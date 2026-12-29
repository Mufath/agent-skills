---
name: spatial-360-twin
description: >-
  Universal engineering and UX workflow for interactive 360-degree panoramic tours, indoor
  floor-plan directories, multi-floor wayfinding graphs, and WebGL 3D dollhouse viewers (real
  estate, museums, malls, showrooms, warehouses, hospitals, campuses). Prevents WebGL context
  loss, washed-out ACES tone-mapped photos, drifted compass alignment, FIFO-vs-LRU VRAM leaks,
  disconnected routing graphs, bloated static assets, and unsafe local authoring middleware.
---

# Spatial 360 Twin

Build **fast, accurately calibrated, low-memory** interactive 360-degree tours, indoor directories, and multi-floor 3D digital twins for any physical venue without WebGL crashes, crooked compass cones, dead-end routing, or runaway asset bundles.

*For outdoor slippy maps (MapLibre GL, Leaflet, OSM, GeoJSON, H3), use `geospatial-web-map` instead.*

## Non-Negotiable Principles

1. **One spatial angle contract across the whole app.** Define and centralize `yaw` (360-degree viewer angle), `mapBearing` (clockwise from plan North / `-Y`), and `northOffset` (the photo `yaw` that points straight toward plan North) in one shared math module: `mapBearing = (yaw - northOffset) mod 360`. Never scatter ad-hoc sign flips or magic offsets across components.
2. **One shared WebGL context per viewport.** Render the 360-degree inverted sphere and any 3D dollhouse/cutaway model inside a single Three.js (or WebGL) canvas by toggling scene groups and cameras. Dual WebGL canvases trigger `WebGL context lost` crashes on mobile Safari and low-RAM phones.
3. **Color-faithful panoramas, progressive loading, and real cleanup.** Set renderer `outputColorSpace = SRGBColorSpace` and `NoToneMapping` for photographic 360-degree images so bright interiors are never greyed out by filmic tone mapping. Load **procedural compass-grid fallback -> lightweight thumbnail (~40-60 KB WebP) -> full resolution** with async race guards, evict textures via a **true LRU cache** (refresh key order on read + `dispose()`), and expose a `destroy()` method for listeners, observers, and GPU resources.
4. **Validate the spatial graph and asset budgets before shipping.** Run `node scripts/validate-spatial-graph.mjs <data.json> --public-dir public --strict` in pre-build checks to catch dangling edges, self-loops, duplicate links, disconnected rooms (BFS from `default_node`), out-of-bounds plan coordinates, missing media files, and oversized uncompressed images.
5. **Make calibration effortless and authoring local-only.** Provide a lightweight studio/build mode (`?studio=1` or keyboard toggle) with live `yaw`/`pitch`, a one-click "Set Current View as Forward" anchor to compute `northOffset`, and two-way link generation. Guard any dev-only disk-write middleware with loopback-only binding, strict path-traversal checks, extension/MIME allowlists, and body size caps.
6. **Guard UI surfaces against injection and accidental clicks.** Escape every dynamic string in template-based drawers/search/selects, never insert fetched raw SVG markup into `innerHTML` without sanitization, and apply a drag threshold plus post-drag click guard on pan/zoom floor plans.

---

## Workflow

### Phase 1: Spatial Schema & Calibration Contract
Read [references/wayfinding-calibration-and-safety.md](./references/wayfinding-calibration-and-safety.md) before authoring venue data:
1. Reuse [scripts/spatial-math.mjs](./scripts/spatial-math.mjs) as the single source of truth for angle math, meter-per-pixel scaling, polygon area (shoelace), 2D-to-3D coordinate sync, and multi-floor/multi-building shortest-path routing.
2. Separate venue metadata (`buildings`, `floors`, scale `width_m` + `viewbox_width`/`viewbox_height`) from `nodes` (position on 2D plan, optional 3D coords, `panorama` paths + `north_offset`, `connections`, and `items`/POIs).
3. Keep large media files outside JS bundles (e.g., `public/assets/panoramas/thumbs/` and `full/`, or zero-egress object storage with CORS enabled for WebGL textures).

### Phase 2: Graph & Asset Validation Gate
Run the zero-dependency validator as part of `npm run validate` and `npm run build`:

```bash
node scripts/validate-spatial-graph.mjs src/data/spatial_data.json --public-dir public --max-asset-mb 3 --strict
```

Resolve every reported error (missing coordinates, dangling targets, self-loops, duplicate edges, out-of-bounds plan markers, unreachable nodes, missing panorama files) and compress any floor plan or panorama that exceeds the asset budget before deploying.

### Phase 3: Single-Context Viewer, Transitions & Wayfinding
Read [references/webgl-panorama-and-dollhouse.md](./references/webgl-panorama-and-dollhouse.md) before implementing the renderer:
1. Initialize one WebGL renderer/scene/camera pair with `SRGBColorSpace` + `NoToneMapping`, `pixelRatio <= 2`, and `crossOrigin = 'anonymous'` on the texture loader.
2. Implement 3-tier loading (procedural Canvas compass grid -> WebP thumb -> full-res) and ignore stale async callbacks whose node ID no longer matches the active node.
3. For immersive navigation transitions, rotate a translucent inner `transitionSphere` (`depthWrite: false`) to match the target node's aligned heading before crossfading and gliding forward, preserving world compass direction across same-floor moves.
4. Wire multi-floor shortest-path routing (`findShortestPath` + `generateTurnByTurn`) to render animated SVG dash overlays per active floor/building and optional 3D curved tubes in dollhouse mode.
5. Implement `destroy()` to remove window listeners, disconnect `ResizeObserver`, dispose geometries/materials/textures, and clear caches cleanly.

### Phase 4: Localhost Authoring, Pan/Zoom Minimap & QA
1. For pure-DOM raster/SVG minimaps, apply `>= 4px` drag threshold, `justDragged` click guard, cursor/pinch-midpoint zooming, and `ResizeObserver` sizing.
2. Restrict client-side PIN gates to local UX convenience only, and bind dev-only save/upload middleware to loopback with strict path checks and allowlists.
3. Wrap the WebGL viewport in an error boundary (or WebGL-unsupported fallback) and verify on **desktop (`1440px`) and mobile (`390px`)**:
   - Rotate 360 degrees and confirm the minimap cone of vision tracks doorways accurately across multiple nodes.
   - Step rapidly across 4+ nodes to confirm zero flickering, zero stale textures, and bounded VRAM usage.
   - Toggle 2D/360/3D modes repeatedly and confirm smooth switching with zero context loss.
   - Calculate a cross-floor (and cross-building, if present) route and verify turn-by-turn steps and rendered segments match real paths.

---

## Bundled Files

- [references/webgl-panorama-and-dollhouse.md](./references/webgl-panorama-and-dollhouse.md) - Single WebGL context pattern, sRGB/`NoToneMapping` setup, dual-sphere heading-preserving transitions, 3-tier procedural/LQIP/full loading, true LRU cache, and teardown checklist.
- [references/wayfinding-calibration-and-safety.md](./references/wayfinding-calibration-and-safety.md) - Coordinate/angle math conventions, `north_offset` calibration workflows, multi-floor/multi-building Dijkstra routing edge cases, pure-DOM pan/zoom minimaps, local authoring studio safety, and static asset budgets.
- [scripts/spatial-math.mjs](./scripts/spatial-math.mjs) - Zero-dependency pure helpers for angle normalization, compass calibration, meter/polygon math, 2D-to-3D sync, true `LruCache`, and multi-floor/multi-building Dijkstra + turn-by-turn instructions.
- [scripts/spatial-math.test.mjs](./scripts/spatial-math.test.mjs) - Unit tests for `spatial-math.mjs` via `node --test`.
- [scripts/validate-spatial-graph.mjs](./scripts/validate-spatial-graph.mjs) - Zero-dependency pre-build validator checking schema fields, dangling/duplicate/self-loop edges, bidirectional symmetry, BFS reachability, plan coordinate bounds, optional asset existence, and file size budgets.
- [scripts/validate-spatial-graph.test.mjs](./scripts/validate-spatial-graph.test.mjs) - Unit tests for `validate-spatial-graph.mjs` via `node --test`.
