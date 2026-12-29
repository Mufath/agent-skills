# MapLibre UX, Overlays & WebGL Resilience

Good map data still fails users if basemaps wash out overlays, pins pile on top of each other, or one missing import/WebGL error blanks the entire page.

## 1. Dual-Theme Basemap Pairing

Always define matching Light and Dark styles rather than leaving bright white tiles inside a dark UI (or vice versa):

- **Vector tiles (preferred):** Pair crisp neutral styles such as CARTO Voyager (light) and CARTO Dark Matter (dark), keeping base road colors muted so semantic data polylines stand out immediately.
- **Raster fallback (OpenStreetMap standard):** If a project offers standard OSM tiles, keep a dimmed/desaturated paint adjustment (`raster-brightness-max`, `raster-contrast`) for dark mode so overlays remain readable.
- **Semantic line contrast:** Ensure corridor polylines have subtle casing/outline (e.g., thin white or dark backing line beneath the colored stroke) when overlaying busy street grids or satellite imagery.

## 2. Anti-Overlap Marker & Label Hierarchy

Fixed DOM markers collide fast when corridors sit close together:

1. **Cluster or aggregate** dense markers at low zoom levels (`cluster: true` on GeoJSON sources in MapLibre).
2. **Gate labels by zoom:** Show concise numeric pills or icons first; reveal street names on higher zoom, hover, or active selection.
3. **Use `tabular-nums`** inside numeric badge pins (prices, speeds, sensor values, counts) so live updates never shift marker width or jitter horizontally.
4. **Separate active selection visually:** Elevate `z-index` and highlight stroke width/ring only for the currently selected corridor or pin; keep siblings calm.
5. **Respect attribution and safe areas:** Keep floating search bars, legend chips, and route comparison banners clear of map zoom controls, attribution text, and mobile bottom bars.

## 3. Crowdsensed, Estimated & Stale Data Transparency

Whenever a map renders moving sensors, user reports, or model estimates instead of authoritative live feeds:

- Label it honestly (e.g., **Indicative Data**, last updated timestamp, sample/pass count, or confidence level).
- Show an explicit **expired/stale state** when readings age past the freshness window (for example muted gray dashed polyline rather than pretending old data is live).
- Keep legend thresholds short and visual (color swatch + label + range) instead of dense paragraphs inside popups.

## 4. Resilience & Lifecycle Hygiene

- **Wrap the map canvas in an `ErrorBoundary`:** WebGL context creation fails on some headless browsers, older phones, and restricted WebViews; render a calm fallback card with a retry button (and optional list view of the same items).
- **Clean up on unmount:** Call `map.remove()`, clear event listeners, abort in-flight GeoJSON fetches (`AbortController`), and avoid recreating the map instance on every React render.
- **Keep map wrapper modules maintainable:** Avoid pasting thousands of lines of third-party wrapper primitives + business logic into one component file. Split map engine setup, data loading, layers, and detail sheets into focused modules.
- **Check both themes and viewports before handoff:** Inspect `1440px` desktop and `390px` mobile in both Light and Dark mode, checking intersections zoomed in and full city bounds zoomed out.
