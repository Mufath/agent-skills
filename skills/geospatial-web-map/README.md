# geospatial-web-map

Practical engineering and UX workflow for building interactive web maps with **MapLibre GL**, **Leaflet**, **OpenStreetMap**, **GeoJSON**, **H3 hexagons**, and routing overlays.

## What This Skill Prevents

- Mixed `[lat, lng]` vs `[lng, lat]` coordinate bugs inside the same repository.
- U-turn loops and spikes caused by feeding raw vehicle routing output as road centerlines.
- Coarse jagged straight-line shortcuts from aggressive curve simplification.
- Giant inline coordinate arrays bloating TypeScript bundles and git diffs.
- Overlapping marker/pin piles and illegible overlays in light or dark basemaps.
- Blank-screen WebGL/MapLibre crashes missing an `ErrorBoundary`.

## Contents

- [`SKILL.md`](./SKILL.md) - Core principles and 4-phase workflow.
- [`references/geometry-and-coordinates.md`](./references/geometry-and-coordinates.md) - Coordinate order contract, OSM vs OSRM guidance, simplification limits, and GeoJSON storage.
- [`references/maplibre-ux-and-resilience.md`](./references/maplibre-ux-and-resilience.md) - Dual-theme basemaps, pin anti-overlap patterns, indicative/stale data UI, and crash resilience.
- [`scripts/validate-geojson.mjs`](./scripts/validate-geojson.mjs) - Zero-dependency GeoJSON integrity & spike validator.
- [`scripts/validate-geojson.test.mjs`](./scripts/validate-geojson.test.mjs) - Automated tests (`node --test`).

## Quick Validator Usage

```bash
node skills/geospatial-web-map/scripts/validate-geojson.mjs path/to/data.geojson --bbox minLng,minLat,maxLng,maxLat --strict
```

Run tests:

```bash
node --test skills/geospatial-web-map/scripts/validate-geojson.test.mjs
```
