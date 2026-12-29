# spatial-360-twin

Universal engineering and UX workflow for interactive 360-degree panoramic tours, indoor floor-plan directories, multi-floor wayfinding graphs, and WebGL 3D dollhouse viewers (real estate, museums, malls, showrooms, warehouses, hospitals, campuses).

## What's Inside

- `SKILL.md` - Core principles and 4-phase implementation workflow.
- `references/webgl-panorama-and-dollhouse.md` - Single WebGL context architecture, color management, heading-preserving transitions, progressive 3-tier loading, true LRU caching, and clean teardown.
- `references/wayfinding-calibration-and-safety.md` - Shared angle contract (`yaw`, `mapBearing`, `north_offset`), calibration studio UX, multi-floor/multi-building routing, pure-DOM pan/zoom minimaps, local dev-middleware safety, and static asset budgets.
- `scripts/spatial-math.mjs` - Pure zero-dependency helpers (angles, calibration, polygon area, 2D-to-3D sync, `LruCache`, Dijkstra + turn-by-turn generator).
- `scripts/validate-spatial-graph.mjs` - Pre-build CLI validator for spatial JSON graphs and optional asset existence/size budgets.

## Quick Verification

```bash
node --test skills/spatial-360-twin/scripts/spatial-math.test.mjs skills/spatial-360-twin/scripts/validate-spatial-graph.test.mjs
node skills/spatial-360-twin/scripts/validate-spatial-graph.mjs path/to/spatial_data.json --public-dir public --max-asset-mb 3 --strict
```
