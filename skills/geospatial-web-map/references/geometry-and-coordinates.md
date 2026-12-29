# Geometry, Coordinates & Routing Integrity

Most web map bugs come from bad coordinate conventions or bad geometry sources, not from map styling. Lock these rules before rendering a single layer.

## 1. Strict `[lng, lat]` GeoJSON Contract

GeoJSON (RFC 7946), MapLibre GL, Mapbox GL, and Turf.js **all** expect **`[longitude, latitude]`**. Leaflet and many H3 helpers expect **`[latitude, longitude]`**.

Never mix both silently in the same file or data model.

```ts
export type LngLat = readonly [lng: number, lat: number]; // GeoJSON & MapLibre standard
export type LatLng = readonly [lat: number, lng: number]; // Boundary-only adapter type

export const toLatLng = ([lng, lat]: LngLat): LatLng => [lat, lng];
export const toLngLat = ([lat, lng]: LatLng): LngLat => [lng, lat];
```

**Why valid-range checks alone are not enough:**
In many countries (for example Indonesia, `lat ≈ -7.3`, `lng ≈ 112.7`), `|lat| <= 90` catches an obvious swap on `112.7`, **but** in regions where both coordinates fall inside `[-90, 90]` (e.g., Europe or parts of the US), a swap silently plots in the ocean or wrong hemisphere. Always pass an explicit `--bbox minLng,minLat,maxLng,maxLat` to `scripts/validate-geojson.mjs`.

## 2. Road Centerlines vs Vehicle Routing Output

| Goal | Use | Avoid |
| :--- | :--- | :--- |
| Display a street corridor or status polyline (AQI, traffic, flood) | **OSM centerline ways** or curated vector geometry | Raw OSRM/Google Directions vehicle route |
| Show A-to-B turn-by-turn or route comparison | Routing engine output verified against sharp reversal spikes | Hand-drawn straight lines across blocks |
| Highlight a zone or H3 hexagon | Closed GeoJSON `Polygon` ring (`ring[0] === ring[ring.length - 1]`) | Unclosed 6-vertex arrays passed to polygon layers |

**The divided-arterial U-turn trap:**
Vehicle routers obey one-way tags and turn restrictions. If a start/end waypoint snaps to the opposite carriageway of a divided arterial road, the router emits a long detour with a `180°` U-turn loop that renders as an ugly spike on corridor maps. Always inspect high turning angles (`> 155°` over short segments) and prefer real OSM ways for corridor visualization.

## 3. Curve Density & Simplification Guardrails

- Keep vertex density consistent across all corridors in the same map (avoid mixing high-density curved roads with 3-point coarse shortcuts).
- When simplifying with Douglas-Peucker, use a gentle tolerance tuned to your minimum zoom level (for city street maps at zoom 12-15, roughly `5m-15m` / `0.00005°-0.00015°`) and visually inspect curved interchanges.
- Flag single segments longer than expected (e.g., `> 1,200 m` inside an urban corridor polyline) as potential accidental shortcuts.

## 4. Static `.geojson` Assets Over Giant Inline `.ts` Files

- Never commit 2,000-10,000 lines of raw coordinate arrays inside `.ts` or `.tsx` files. It bloats JS bundles, slows TypeScript checks, and ruins git diffs.
- Save geometries under `public/data/<city-or-layer>.geojson` and load them with `fetch()` (or a build-time JSON import if small and tree-shaken).
- Keep UI metadata (names, IDs, categories, live metrics) decoupled from heavy polyline geometry so updating copy or metrics does not rewrite thousands of coordinate lines.
