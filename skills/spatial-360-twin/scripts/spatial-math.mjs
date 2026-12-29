/**
 * Universal pure spatial math, calibration, true LRU cache, and multi-floor
 * Dijkstra wayfinding helpers for 360-degree tours and indoor digital twins.
 *
 * Angle convention:
 * - `yaw` (0..360 deg): clockwise viewer angle when viewed from above.
 * - `mapBearing` (0..360 deg): clockwise compass angle from plan North (-Y = 0, +X = 90).
 * - `northOffset` (0..360 deg): panorama `yaw` that faces plan North (-Y).
 *   mapBearing = (yaw - northOffset) mod 360
 *   yaw        = (mapBearing + northOffset) mod 360
 */

export function normalizeAngle(deg) {
  const num = Number(deg);
  if (!Number.isFinite(num)) return 0;
  return ((num % 360) + 360) % 360;
}

export function yawToMapBearing(yaw, northOffset = 0) {
  return normalizeAngle((Number(yaw) || 0) - (Number(northOffset) || 0));
}

export function mapBearingToYaw(mapBearing, northOffset = 0) {
  return normalizeAngle((Number(mapBearing) || 0) + (Number(northOffset) || 0));
}

export function computeMapBearing(fromPos, toPos) {
  if (!fromPos || !toPos) return 0;
  const dx = (Number(toPos.x) || 0) - (Number(fromPos.x) || 0);
  const dy = (Number(toPos.y) || 0) - (Number(fromPos.y) || 0);
  if (Math.abs(dx) < 1e-6 && Math.abs(dy) < 1e-6) return 0;
  return normalizeAngle((Math.atan2(dx, -dy) * 180) / Math.PI);
}

export function computeNorthOffset(currentYaw, targetMapBearing) {
  return Math.round(normalizeAngle((Number(currentYaw) || 0) - (Number(targetMapBearing) || 0)));
}

export function computeConnectionYaw(fromNode, toNode) {
  if (!fromNode?.position_2d || !toNode?.position_2d) return null;
  if ((fromNode.floor ?? 1) !== (toNode.floor ?? 1)) return null;
  if ((fromNode.building ?? 'default') !== (toNode.building ?? 'default')) return null;

  const dx = (Number(toNode.position_2d.x) || 0) - (Number(fromNode.position_2d.x) || 0);
  const dy = (Number(toNode.position_2d.y) || 0) - (Number(fromNode.position_2d.y) || 0);
  if (Math.hypot(dx, dy) < 1) return null;

  const bearing = computeMapBearing(fromNode.position_2d, toNode.position_2d);
  const northOffset = fromNode.panorama?.north_offset ?? 0;
  return Math.round(mapBearingToYaw(bearing, northOffset));
}

export function autoCalibrateConnections(nodesMap, { nodeId = null, floor = null, building = null } = {}) {
  let updatedCount = 0;
  const targets = nodeId ? (nodesMap[nodeId] ? [nodesMap[nodeId]] : []) : Object.values(nodesMap);

  for (const node of targets) {
    if (floor !== null && (node.floor ?? 1) !== floor) continue;
    if (building !== null && (node.building ?? 'default') !== building) continue;

    for (const conn of node.connections || []) {
      const targetNode = nodesMap[conn.target_node];
      const computedYaw = computeConnectionYaw(node, targetNode);
      if (computedYaw !== null) {
        conn.yaw = computedYaw;
        updatedCount++;
      }
    }
  }

  return updatedCount;
}

export function getMetersPerPixel(floorConfig, fallbackMetersPerPixel = 85 / 1024) {
  const scale = floorConfig?.scale;
  if (!scale || !scale.viewbox_width || !scale.width_m) {
    return fallbackMetersPerPixel;
  }
  return scale.width_m / scale.viewbox_width;
}

export function computePolygonMetrics(points, floorConfig) {
  if (!Array.isArray(points) || points.length < 2) return null;
  const mPerPx = getMetersPerPixel(floorConfig);

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.y > maxY) maxY = pt.y;
  }

  const bboxWidthM = (maxX - minX) * mPerPx;
  const bboxHeightM = (maxY - minY) * mPerPx;

  let areaPx = 0;
  if (points.length === 2) {
    areaPx = Math.abs((maxX - minX) * (maxY - minY));
  } else {
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const b = points[(i + 1) % points.length];
      areaPx += a.x * b.y - b.x * a.y;
    }
    areaPx = Math.abs(areaPx) / 2;
  }

  return {
    length_m: Number(Math.max(bboxWidthM, bboxHeightM).toFixed(2)),
    width_m: Number(Math.min(bboxWidthM, bboxHeightM).toFixed(2)),
    area_m2: Number((areaPx * mPerPx * mPerPx).toFixed(2)),
    center: {
      x: Math.round((minX + maxX) / 2),
      y: Math.round((minY + maxY) / 2),
    },
  };
}

export function syncNode3DFromPlan(node, floorConfig, floorHeightM = 4.0) {
  if (!node?.position_2d || !floorConfig?.scale) return null;
  const { viewbox_width = 1024, viewbox_height = 679 } = floorConfig.scale;
  const mPerPx = getMetersPerPixel(floorConfig);

  const coords = {
    x: Number((((node.position_2d.x - viewbox_width / 2) * mPerPx)).toFixed(2)),
    y: Number((((node.floor ?? 1) - 1) * floorHeightM).toFixed(2)),
    z: Number((((node.position_2d.y - viewbox_height / 2) * mPerPx)).toFixed(2)),
  };
  node.position_3d = coords;
  return coords;
}

/**
 * True LRU cache backed by JS Map insertion order.
 * Unlike plain FIFO Map eviction, `get()` refreshes key recency.
 */
export class LruCache {
  constructor(maxSize = 4, onEvict = null) {
    if (!Number.isInteger(maxSize) || maxSize < 1) {
      throw new RangeError('LruCache maxSize must be an integer >= 1.');
    }
    this.maxSize = maxSize;
    this.onEvict = onEvict;
    this.store = new Map();
  }

  get size() {
    return this.store.size;
  }

  has(key) {
    return this.store.has(key);
  }

  get(key) {
    if (!this.store.has(key)) return undefined;
    const value = this.store.get(key);
    this.store.delete(key);
    this.store.set(key, value);
    return value;
  }

  set(key, value) {
    if (this.store.has(key)) {
      const prev = this.store.get(key);
      this.store.delete(key);
      if (prev !== value && this.onEvict) {
        this.onEvict(prev, key);
      }
    } else if (this.store.size >= this.maxSize) {
      const oldestKey = this.store.keys().next().value;
      const oldestVal = this.store.get(oldestKey);
      this.store.delete(oldestKey);
      if (this.onEvict) {
        this.onEvict(oldestVal, oldestKey);
      }
    }
    this.store.set(key, value);
  }

  clear() {
    if (this.onEvict) {
      for (const [key, value] of this.store.entries()) {
        this.onEvict(value, key);
      }
    }
    this.store.clear();
  }

  keys() {
    return Array.from(this.store.keys());
  }
}

export function calculateEdgeWeight(
  nodeA,
  nodeB,
  { getScale = () => 85 / 1024, floorPenaltyM = 8.0, buildingPenaltyM = 35.0 } = {}
) {
  if (!nodeA || !nodeB) return Infinity;
  const bldgA = nodeA.building ?? 'default';
  const bldgB = nodeB.building ?? 'default';
  if (bldgA !== bldgB) return buildingPenaltyM;

  const floorA = nodeA.floor ?? 1;
  const floorB = nodeB.floor ?? 1;
  if (floorA !== floorB) return Math.abs(floorA - floorB) * floorPenaltyM;

  const scale = getScale(nodeA);
  const dx = (nodeB.position_2d.x - nodeA.position_2d.x) * scale;
  const dy = (nodeB.position_2d.y - nodeA.position_2d.y) * scale;
  return Math.hypot(dx, dy);
}

export function generateTurnByTurn(path, nodes, weightOptions = {}) {
  const steps = [];

  for (let i = 0; i < path.length - 1; i++) {
    const fromNode = nodes[path[i]];
    const toNode = nodes[path[i + 1]];
    const dist = Math.round(calculateEdgeWeight(fromNode, toNode, weightOptions));
    const fromBldg = fromNode.building ?? 'default';
    const toBldg = toNode.building ?? 'default';

    // Check cross-building BEFORE cross-floor so ground-floor transfers are never labeled "straight".
    if (fromBldg !== toBldg) {
      steps.push({
        step: i + 1,
        action: 'cross_building',
        text: `Transfer to building ${toBldg} (${toNode.name || toNode.id})`,
        targetNode: toNode.id,
        targetFloor: toNode.floor ?? 1,
        targetBuilding: toBldg,
        distance: dist,
      });
      continue;
    }

    if ((fromNode.floor ?? 1) !== (toNode.floor ?? 1)) {
      const isUp = (toNode.floor ?? 1) > (fromNode.floor ?? 1);
      steps.push({
        step: i + 1,
        action: isUp ? 'go_up' : 'go_down',
        text: `${isUp ? 'Go up' : 'Go down'} to floor ${toNode.floor ?? 1}`,
        targetNode: toNode.id,
        targetFloor: toNode.floor ?? 1,
        targetBuilding: toBldg,
        distance: dist,
      });
      continue;
    }

    const conn = (fromNode.connections || []).find((c) => c.target_node === toNode.id);
    const label = conn?.label || toNode.name || toNode.id;
    let action = 'straight';

    if (i > 0) {
      const prevNode = nodes[path[i - 1]];
      if (
        (prevNode.building ?? 'default') === fromBldg &&
        (prevNode.floor ?? 1) === (fromNode.floor ?? 1)
      ) {
        const v1x = fromNode.position_2d.x - prevNode.position_2d.x;
        const v1y = fromNode.position_2d.y - prevNode.position_2d.y;
        const v2x = toNode.position_2d.x - fromNode.position_2d.x;
        const v2y = toNode.position_2d.y - fromNode.position_2d.y;

        let diffDeg = ((Math.atan2(v2y, v2x) - Math.atan2(v1y, v1x)) * 180) / Math.PI;
        while (diffDeg > 180) diffDeg -= 360;
        while (diffDeg < -180) diffDeg += 360;

        if (diffDeg > 35 && diffDeg < 145) action = 'turn_right';
        else if (diffDeg < -35 && diffDeg > -145) action = 'turn_left';
        else if (Math.abs(diffDeg) >= 145) action = 'u_turn';
      }
    }

    steps.push({
      step: i + 1,
      action,
      text: `${action.replace('_', ' ')} for ${dist}m (${label})`,
      targetNode: toNode.id,
      targetFloor: toNode.floor ?? 1,
      targetBuilding: toBldg,
      distance: dist,
    });
  }

  const lastNode = nodes[path[path.length - 1]];
  steps.push({
    step: steps.length + 1,
    action: 'arrive',
    text: `Arrive at ${lastNode.name || lastNode.id} (Floor ${lastNode.floor ?? 1})`,
    targetNode: lastNode.id,
    targetFloor: lastNode.floor ?? 1,
    targetBuilding: lastNode.building ?? 'default',
    distance: 0,
  });

  return steps;
}

export function findShortestPath(nodes, startId, targetId, options = {}) {
  const { walkingSpeedMps = 1.2, ...weightOptions } = options;
  if (!nodes?.[startId] || !nodes?.[targetId]) return null;

  if (startId === targetId) {
    return {
      path: [startId],
      totalDistance: 0,
      estimatedSeconds: 0,
      instructions: [
        {
          step: 1,
          action: 'arrive',
          text: `Already at ${nodes[startId].name || startId}`,
          targetNode: startId,
          targetFloor: nodes[startId].floor ?? 1,
          targetBuilding: nodes[startId].building ?? 'default',
          distance: 0,
        },
      ],
    };
  }

  const distances = new Map();
  const previous = new Map();
  const unvisited = new Set(Object.keys(nodes));

  for (const id of unvisited) {
    distances.set(id, Infinity);
    previous.set(id, null);
  }
  distances.set(startId, 0);

  while (unvisited.size > 0) {
    let current = null;
    let minDistance = Infinity;

    for (const id of unvisited) {
      const d = distances.get(id);
      if (d < minDistance) {
        minDistance = d;
        current = id;
      }
    }

    if (current === null || minDistance === Infinity || current === targetId) break;
    unvisited.delete(current);

    const currentNode = nodes[current];
    for (const conn of currentNode.connections || []) {
      const neighborId = conn.target_node;
      if (!unvisited.has(neighborId)) continue;
      const alt = minDistance + calculateEdgeWeight(currentNode, nodes[neighborId], weightOptions);
      if (alt < distances.get(neighborId)) {
        distances.set(neighborId, alt);
        previous.set(neighborId, current);
      }
    }
  }

  const path = [];
  let cursor = targetId;
  while (cursor !== null) {
    path.unshift(cursor);
    cursor = previous.get(cursor);
  }

  if (path.length === 0 || path[0] !== startId) return null;

  const totalDistance = Math.round(distances.get(targetId));
  return {
    path,
    totalDistance,
    estimatedSeconds: Math.round(totalDistance / walkingSpeedMps),
    instructions: generateTurnByTurn(path, nodes, weightOptions),
  };
}
