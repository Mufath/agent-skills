#!/usr/bin/env node
/**
 * Zero-dependency GeoJSON integrity & road-geometry validator for geospatial-web-map.
 * Catches common map bugs before data reaches the browser:
 *   - Invalid GeoJSON structure or non-numeric coordinates
 *   - Out-of-range coordinates / likely [lat, lng] swaps
 *   - Bounding-box escapes (--bbox minLng,minLat,maxLng,maxLat)
 *   - Unclosed Polygon rings (first !== last)
 *   - Duplicate consecutive vertices
 *   - Sharp U-turn / reversal spikes (turn angle > --max-turn within short segments)
 *   - Suspiciously long straight-line jumps (--max-jump-m)
 *
 * Usage:
 *   node validate-geojson.mjs <file.geojson> [--bbox minLng,minLat,maxLng,maxLat]
 *     [--max-turn 155] [--max-seg-m 250] [--max-jump-m 1500] [--strict]
 */

import fs from 'node:fs';
import path from 'node:path';

const EARTH_RADIUS_M = 6371000;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

function haversineMeters([lng1, lat1], [lng2, lat2]) {
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(a)));
}

function turnAngleDegrees(a, b, c) {
  // Local equirectangular projection around b for accurate urban turn angles
  const cosLat = Math.cos(toRad(b[1]));
  const v1x = (b[0] - a[0]) * cosLat;
  const v1y = b[1] - a[1];
  const v2x = (c[0] - b[0]) * cosLat;
  const v2y = c[1] - b[1];
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 === 0 || m2 === 0) return 0;
  const cosTheta = Math.max(-1, Math.min(1, (v1x * v2x + v1y * v2y) / (m1 * m2)));
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

function parseArgs(argv) {
  const args = {
    file: null,
    bbox: null,
    maxTurn: 155,
    maxSegM: 250,
    maxJumpM: 1500,
    strict: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--strict') {
      args.strict = true;
    } else if (token === '--bbox' && argv[i + 1]) {
      const nums = argv[++i].split(',').map(Number);
      if (nums.length !== 4 || nums.some((n) => !Number.isFinite(n))) {
        throw new Error('Invalid --bbox format. Expected minLng,minLat,maxLng,maxLat.');
      }
      args.bbox = nums;
    } else if (token === '--max-turn' && argv[i + 1]) {
      args.maxTurn = Number(argv[++i]);
    } else if (token === '--max-seg-m' && argv[i + 1]) {
      args.maxSegM = Number(argv[++i]);
    } else if (token === '--max-jump-m' && argv[i + 1]) {
      args.maxJumpM = Number(argv[++i]);
    } else if (!token.startsWith('--') && !args.file) {
      args.file = path.resolve(token);
    }
  }
  return args;
}

function samePoint(a, b) {
  return a[0] === b[0] && a[1] === b[1];
}

function validateCoord(coord, label, args, findings) {
  if (!Array.isArray(coord) || coord.length < 2 || !Number.isFinite(coord[0]) || !Number.isFinite(coord[1])) {
    findings.push({ severity: 'error', rule: 'invalid-coord', label, message: `Invalid coordinate: ${JSON.stringify(coord)}` });
    return false;
  }
  const [lng, lat] = coord;
  if (Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    const swapHint = Math.abs(lng) <= 90 && Math.abs(lat) <= 180 ? ' Likely swapped [lat, lng] instead of [lng, lat].' : '';
    findings.push({ severity: 'error', rule: 'coord-out-of-range', label, message: `Out-of-range [${lng}, ${lat}].${swapHint}` });
    return false;
  }
  if (args.bbox) {
    const [minLng, minLat, maxLng, maxLat] = args.bbox;
    if (lng < minLng || lng > maxLng || lat < minLat || lat > maxLat) {
      const swappedInBbox = lat >= minLng && lat <= maxLng && lng >= minLat && lng <= maxLat;
      const hint = swappedInBbox ? ' Swapping gives a point inside --bbox (probable [lat, lng] bug).' : '';
      findings.push({
        severity: 'error',
        rule: 'coord-outside-bbox',
        label,
        message: `Coordinate [${lng}, ${lat}] is outside --bbox.${hint}`,
      });
      return false;
    }
  }
  return true;
}

function validateSequence(coords, label, args, findings, { closed = false } = {}) {
  if (!Array.isArray(coords) || coords.length < (closed ? 4 : 2)) {
    findings.push({
      severity: 'error',
      rule: 'too-few-coords',
      label,
      message: `Expected at least ${closed ? 4 : 2} coordinates, found ${Array.isArray(coords) ? coords.length : 0}.`,
    });
    return;
  }

  let validCount = 0;
  for (let i = 0; i < coords.length; i++) {
    if (validateCoord(coords[i], `${label}[${i}]`, args, findings)) validCount++;
  }
  if (validCount < coords.length) return;

  if (closed && !samePoint(coords[0], coords[coords.length - 1])) {
    findings.push({
      severity: 'error',
      rule: 'unclosed-ring',
      label,
      message: `Polygon ring is not closed (first ${JSON.stringify(coords[0])} !== last ${JSON.stringify(coords[coords.length - 1])}).`,
    });
  }

  const deduped = [];
  for (let i = 0; i < coords.length; i++) {
    if (i > 0 && samePoint(coords[i], coords[i - 1])) {
      findings.push({
        severity: 'warn',
        rule: 'duplicate-coord',
        label: `${label}[${i}]`,
        message: `Duplicate consecutive coordinate [${coords[i][0]}, ${coords[i][1]}].`,
      });
      continue;
    }
    deduped.push(coords[i]);
  }

  for (let i = 1; i < deduped.length; i++) {
    const dist = haversineMeters(deduped[i - 1], deduped[i]);
    if (args.maxJumpM > 0 && dist > args.maxJumpM) {
      findings.push({
        severity: 'warn',
        rule: 'coarse-jump',
        label: `${label}[${i - 1}->${i}]`,
        message: `Long straight segment (${Math.round(dist)}m > ${args.maxJumpM}m). Verify it is not an over-simplified shortcut.`,
      });
    }
  }

  for (let i = 1; i < deduped.length - 1; i++) {
    const d1 = haversineMeters(deduped[i - 1], deduped[i]);
    const d2 = haversineMeters(deduped[i], deduped[i + 1]);
    if (d1 <= args.maxSegM && d2 <= args.maxSegM) {
      const angle = turnAngleDegrees(deduped[i - 1], deduped[i], deduped[i + 1]);
      if (angle > args.maxTurn) {
        findings.push({
          severity: 'warn',
          rule: 'u-turn-spike',
          label: `${label}[${i}]`,
          message: `Sharp reversal spike (${angle.toFixed(1)} deg > ${args.maxTurn} deg) between ${Math.round(d1)}m and ${Math.round(d2)}m segments.`,
        });
      }
    }
  }
}

function validateGeometry(geom, label, args, findings) {
  if (!geom || typeof geom !== 'object' || !geom.type) {
    findings.push({ severity: 'error', rule: 'invalid-geometry', label, message: 'Missing geometry or geometry.type.' });
    return;
  }
  switch (geom.type) {
    case 'Point':
      validateCoord(geom.coordinates, label, args, findings);
      break;
    case 'MultiPoint':
      (geom.coordinates || []).forEach((c, i) => validateCoord(c, `${label}[${i}]`, args, findings));
      break;
    case 'LineString':
      validateSequence(geom.coordinates, label, args, findings, { closed: false });
      break;
    case 'MultiLineString':
      (geom.coordinates || []).forEach((line, i) => validateSequence(line, `${label}.line${i}`, args, findings, { closed: false }));
      break;
    case 'Polygon':
      (geom.coordinates || []).forEach((ring, i) => validateSequence(ring, `${label}.ring${i}`, args, findings, { closed: true }));
      break;
    case 'MultiPolygon':
      (geom.coordinates || []).forEach((poly, i) =>
        (poly || []).forEach((ring, j) => validateSequence(ring, `${label}.poly${i}.ring${j}`, args, findings, { closed: true }))
      );
      break;
    case 'GeometryCollection':
      (geom.geometries || []).forEach((g, i) => validateGeometry(g, `${label}.geom${i}`, args, findings));
      break;
    default:
      findings.push({ severity: 'error', rule: 'unknown-geometry-type', label, message: `Unsupported geometry type "${geom.type}".` });
  }
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(2);
  }

  if (!args.file) {
    console.error('Usage: node validate-geojson.mjs <file.geojson> [--bbox minLng,minLat,maxLng,maxLat] [--strict]');
    process.exit(2);
  }
  if (!fs.existsSync(args.file)) {
    console.error(`File not found: ${args.file}`);
    process.exit(2);
  }

  let data;
  try {
    data = JSON.parse(fs.readFileSync(args.file, 'utf8'));
  } catch (err) {
    console.error(`Invalid JSON: ${err.message}`);
    process.exit(1);
  }

  const findings = [];
  let featureCount = 0;

  if (data.type === 'FeatureCollection') {
    if (!Array.isArray(data.features)) {
      findings.push({ severity: 'error', rule: 'invalid-fc', label: 'root', message: 'FeatureCollection.features must be an array.' });
    } else {
      featureCount = data.features.length;
      data.features.forEach((feat, i) => {
        const label = feat?.properties?.id || feat?.properties?.name || feat?.id || `feature[${i}]`;
        if (feat?.type !== 'Feature') {
          findings.push({ severity: 'error', rule: 'invalid-feature', label, message: 'Entry inside features[] must have type "Feature".' });
          return;
        }
        validateGeometry(feat.geometry, String(label), args, findings);
      });
    }
  } else if (data.type === 'Feature') {
    featureCount = 1;
    const label = data?.properties?.id || data?.properties?.name || data?.id || 'feature[0]';
    validateGeometry(data.geometry, String(label), args, findings);
  } else {
    featureCount = 1;
    validateGeometry(data, 'root', args, findings);
  }

  const errors = findings.filter((f) => f.severity === 'error');
  const warns = findings.filter((f) => f.severity === 'warn');

  console.log(`=== geospatial-web-map GeoJSON check ===`);
  console.log(`Features checked: ${featureCount} | Errors: ${errors.length} | Warnings: ${warns.length}`);
  for (const f of findings) {
    const tag = f.severity === 'error' ? '[FAIL]' : '[WARN]';
    console.log(`${tag} ${f.label} (${f.rule}) ${f.message}`);
  }

  const failed = errors.length > 0 || (args.strict && warns.length > 0);
  if (failed) {
    console.log(`\nCheck FAILED (${errors.length} error(s), ${warns.length} warning(s)).`);
    process.exit(1);
  }
  console.log(`\nCheck PASSED (${errors.length} error(s), ${warns.length} warning(s)).`);
}

main();
