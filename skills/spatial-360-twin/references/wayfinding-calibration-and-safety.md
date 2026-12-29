# Wayfinding, Calibration & Authoring Safety

Universal patterns for aligning 2D floor plans with 360-degree imagery, computing multi-floor routes, building safe authoring tools, and preventing asset bloat.

## 1. One Shared Spatial Angle Contract

Keep every angle conversion in one pure helper module (`scripts/spatial-math.mjs`):

- **`yaw` (0..360 deg):** Horizontal angle inside the 360-degree viewer, increasing clockwise when viewed from above.
- **`mapBearing` (0..360 deg):** Standard compass angle on the 2D floor plan (`-Y` is top/North `0°`, `+X` is right/East `90°`, `+Y` is bottom/South `180°`, `-X` is left/West `270°`).
- **`northOffset` (0..360 deg):** The `yaw` value inside a specific panorama photo where the camera points straight toward plan North (`-Y`).

Core invariants:

```text
mapBearing  = (yaw - northOffset) mod 360
yaw         = (mapBearing + northOffset) mod 360
northOffset = (currentYaw - targetMapBearing) mod 360
```

Never hardcode per-building offsets inside UI rendering code. Store `north_offset` on each panorama node and compute outgoing doorway angles via `computeConnectionYaw(fromNode, toNode)`.

## 2. Scale, Polygon Metrics & 2D-to-3D Sync

- Define per-floor scale explicitly: `{ width_m, height_m, viewbox_width, viewbox_height }`.
- Derive `metersPerPixel = width_m / viewbox_width` per floor and building (do not assume every floor plan shares identical pixel density).
- Compute room dimensions and areas with the shoelace formula (`computePolygonMetrics`) rather than bounding-box multiplication alone when rooms are L-shaped or polygonal.
- Center 3D coordinates around the floor-plan midpoint (`x = (px - viewbox_width / 2) * mPerPx`, `z = (py - viewbox_height / 2) * mPerPx`, `y = (floor - 1) * floorHeightM`) so 2D edits stay automatically synchronized with 3D dollhouse routes.

## 3. Multi-Floor & Multi-Building Wayfinding (Dijkstra)

- Compute edge weights using **real physical distance in meters** on same-floor edges (`hypot(dx, dy) * floorMetersPerPixel`).
- Apply explicit, documented penalties for **vertical transitions** (e.g., `floorDiff * 8m` per level for stairs, or configurable elevator weight) and **cross-building transfers** (e.g., `35m` or real connector length if available).
- Generate turn-by-turn instructions handling **all three transition types** explicitly:
  1. Cross-building transition (check `fromNode.building !== toNode.building` **before** checking floors so moving between two different ground-floor buildings is never labeled "Walk straight").
  2. Cross-floor transition (`fromNode.floor !== toNode.floor` -> go up / go down).
  3. Same-floor turning angle from consecutive vectors (`atan2(v2) - atan2(v1)` normalized to `[-180, 180]`): `35..145` right, `-145..-35` left, `>= 145` U-turn, otherwise straight.
- Guard `route_renderer` segments by **both** active `building` and active `floor`, otherwise lines from another building on the same floor number draw across the wrong map.

## 4. Pure-DOM Interactive Pan/Zoom Minimap

When a heavy slippy-map library is unnecessary for a single static floor plan (PNG/WebP/SVG):

- Maintain a single centered transform container holding the plan image/SVG, route SVG overlay, interactive node markers, and active position/vision cone so everything zooms and pans in lockstep.
- Use a **`>= 4px` drag threshold** and a short **`justDragged` guard (~100 ms)** so releasing a pan never fires a click event on a node pin underneath.
- Zoom around the **pointer or pinch midpoint**, not the top-left corner, and clamp pan bounds so the plan can never be dragged completely out of view.
- Observe the viewport container with **`ResizeObserver`** to recalculate container aspect-ratio dimensions whenever drawers open, windows resize, or the minimap expands to fullscreen.
- Support keyboard shortcuts when expanded (`Escape` close, `+`/`-` zoom, `0`/`R` reset).

## 5. In-World Calibration Studio & Authoring Safety

A built-in calibration studio cuts manual data-entry errors dramatically:
- Gate behind `?studio=1` or a shortcut like `Shift + S`.
- Display live `yaw`/`pitch` readout and a one-click **"Set Current View as Forward"** action that computes `north_offset` directly from `currentYaw` and the expected forward map bearing.
- Support clicking the 2D floor plan to pick `{ x, y }` coordinates and optionally dragging photos directly onto a doorway in 360 mode to create bidirectional links.

**Mandatory security boundaries for authoring tools:**
- **Dev-only disk-write middleware** (e.g., Vite `configureServer` endpoints that write JSON or upload images): bind only to loopback (never expose unauthenticated write endpoints with `server.host: true` / `0.0.0.0`), sanitize filenames with `path.basename` + strict character allowlist, confirm `resolvedTarget.startsWith(allowedRoot + path.sep)`, enforce an image extension/MIME allowlist, and cap body size.
- **Client-side PIN gates are not real auth:** a `localStorage` or hardcoded PIN modal only prevents accidental clicks during local authoring. Never rely on it to protect production admin APIs or private data.
- **Sanitize dynamic HTML and SVG:** route every interpolated string (including `<option>` tags, form labels, and search subtitles) through one shared `escapeHtml()` helper. Do not inject fetched raw SVG files into `innerHTML` unless sanitized or rendered through `<img src>`.

## 6. Static Asset Size Budgets

Uncompressed floor-plan exports and raw camera JPEGs silently wreck mobile LCP:
- Floor plans (`public/assets/maps/`): target WebP or optimized PNG `<= 1-2 MB` (watch for accidental 10-20 MB uncompressed exports).
- Panorama thumbnails: `<= 60 KB` WebP (`1024x512` or `512x256`).
- Full panoramas: target `<= 1.8-3.0 MB` WebP (`4096x2048` max for general mobile stability).
- Run `scripts/validate-spatial-graph.mjs --public-dir public --max-asset-mb 3 --strict` in CI/pre-build to catch oversized or missing files automatically.
