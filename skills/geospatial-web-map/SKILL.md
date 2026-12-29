---
name: geospatial-web-map
description: >-
  Engineering and UX workflow for interactive web maps using MapLibre GL, Leaflet, OpenStreetMap,
  GeoJSON, H3 hexagons, and routing overlays. Prevents swapped [lat, lng] vs [lng, lat] bugs,
  OSRM U-turn spikes, aggressive curve simplification, giant inline data files, overlapping pins,
  and unguarded WebGL crashes. Use whenever building, auditing, or debugging map visualizations,
  corridor polylines, route comparisons, spatial heatmaps, or GeoJSON datasets.
---

# Geospatial Web Map

Build **accurate, fast, legible, and resilient** web maps without burning hours on swapped coordinates, broken routing loops, overlapping markers, or blank WebGL crashes.

*For indoor floor plans, 360° panoramic tours, or multi-floor 3D dollhouse viewers, pair with or switch to `spatial-360-twin`.*

## Non-Negotiable Principles

1. **One coordinate order across the whole repo: GeoJSON `[lng, lat]`.** Never mix `[lat, lng]` (Leaflet/H3 helpers) and `[lng, lat]` (GeoJSON/MapLibre) silently in the same file or module. Convert only at the library boundary using explicit helper names (`toLatLng`, `toLngLat`).
2. **Validate geometry before shipping.** Run `node scripts/validate-geojson.mjs <file> --bbox minLng,minLat,maxLng,maxLat` on generated or edited GeoJSON/polyline data to catch swapped coordinates, duplicate points, coarse straight-line shortcuts, and U-turn spikes early.
3. **Never confuse vehicle routing output with road centerlines.** Raw OSRM/Directions routes on divided arterials produce U-turn loops and ramp spikes. Pull real OSM centerline ways (or inspect and strip turning-angle spikes) when drawing street corridors.
4. **Keep large geometries out of `.ts` / component bundles.** Store multi-thousand-coordinate polylines and polygons as static `.geojson` files under `public/data/` and load them on demand instead of pasting massive arrays into TypeScript source.
5. **Design legible, non-overlapping map chrome.** Cluster dense points or gate labels by zoom, use `tabular-nums` inside numeric pins, pair matching Light/Dark basemap styles, and clearly label indicative/crowdsensed data with freshness and confidence states.
6. **Guard WebGL/map canvases against crashes.** Always wrap map roots in an `ErrorBoundary`, handle missing WebGL context or tile failures gracefully, and clean up listeners/markers on unmount.

---

## Workflow

### Phase 1: Data Contract & Coordinate Safety
Read [references/geometry-and-coordinates.md](./references/geometry-and-coordinates.md) before authoring or importing map data:
1. Define branded or clearly named coordinate types (`LngLat`, `GeoJsonLineString`).
2. Lock one target bounding box per city/region so automated checks catch valid-range swaps (e.g., `[-7.29, 112.74]` vs `[112.74, -7.29]` in Indonesia).
3. Choose the right geometry source:
   - **Road corridors / polylines:** OSM centerline ways (preserved curvature, consistent vertex density).
   - **Point-to-point navigation comparison:** routing engine output verified free of unintended U-turn loops.
   - **Spatial cells:** H3 / polygon grids converted cleanly to closed GeoJSON `Polygon` rings (`first === last`).
4. Save large datasets (> 500 vertices or > 20 KB) as static `.geojson` files in `public/data/`.

### Phase 2: Geometry Validation Gate
Run the zero-dependency validator before wiring data into the UI:

```bash
node scripts/validate-geojson.mjs public/data/roads.geojson --bbox 112.55,-7.45,112.90,-7.15 --strict
```

Fix every reported error (out-of-range coordinates, bbox mismatches, unclosed rings) and inspect every warning (U-turn reversal spikes, duplicate consecutive vertices, suspiciously long straight jumps).

### Phase 3: Basemap, Overlays & Anti-Overlap UX
Read [references/maplibre-ux-and-resilience.md](./references/maplibre-ux-and-resilience.md) before building map layers and overlays:
1. Pair **Light and Dark** basemap styles (vector or raster fallback) and verify overlay polyline/pin contrast in both modes.
2. Prevent pin and label collisions using clustering, zoom-gated labels, or screen-space collision checks rather than stacking fixed DOM markers.
3. Use `tabular-nums` inside numeric badge pins and route comparison strips so live updates never cause width jitter.
4. For crowdsensed, sensor, or estimated datasets, surface data freshness, sample count/confidence, and an explicit **stale/expired** visual state (e.g., muted dashed line).
5. Put route/segment details in a responsive bottom sheet or side drawer that never traps the map controls.

### Phase 4: Resilience & Localhost Visual QA
1. Wrap the map component in a React `ErrorBoundary` (or framework equivalent) with a retry button.
2. Confirm clean unmount (`map.remove()` / listener cleanup) when toggling routes or switching cities.
3. Visually inspect on **desktop (`1440px`) and mobile (`390px`)** in both light and dark modes:
   - Zoom in on major intersections and divided arterials to verify zero U-turn spikes and zero jagged shortcuts.
   - Zoom out to confirm zero overlapping pin piles and crisp hierarchy.
   - Confirm controls, bottom sheets, and legends never clip or block attribution.

---

## Bundled Files

- [references/geometry-and-coordinates.md](./references/geometry-and-coordinates.md) - Strict `[lng, lat]` contract, OSRM vs OSM centerline rules, curve simplification guardrails, H3 ring closure, and static `.geojson` storage.
- [references/maplibre-ux-and-resilience.md](./references/maplibre-ux-and-resilience.md) - Dual-theme basemap pairing, marker anti-overlap rules, indicative data transparency, bottom-sheet UX, and WebGL `ErrorBoundary` resilience.
- [scripts/validate-geojson.mjs](./scripts/validate-geojson.mjs) - Zero-dependency Node.js validator detecting swapped `[lat, lng]`, bbox escapes, unclosed polygon rings, duplicate vertices, U-turn reversal spikes, and sparse straight-line jumps.
- [scripts/validate-geojson.test.mjs](./scripts/validate-geojson.test.mjs) - Unit tests verifying validator rules via `node --test`.
