# WebGL Panorama & 3D Dollhouse Architecture

Practical patterns for smooth, crash-free 360-degree viewers and cutaway 3D building models on desktop and mobile browsers.

## 1. Single WebGL Context Strategy

Most mobile browsers (especially iOS Safari and 3 GB RAM Android phones) limit concurrent WebGL contexts strictly. Mounting separate canvases for a 360-degree sphere viewer and a 3D dollhouse overview causes silent blank canvases or `WebGL context lost` crashes when users toggle modes.

- Mount **one** `WebGLRenderer`, **one** `Scene`, and **one** `PerspectiveCamera`.
- Place the 360-degree inverted sphere, transition sphere, and hotspot group as one toggleable layer.
- Place the 3D dollhouse group and `OrbitControls` as another toggleable layer (`controls.enabled = false` while in 360 mode).
- On mode switch, toggle `.visible`, swap `scene.background` (neutral daylight backdrop for dollhouse, `null` for 360), reset camera position to `(0, 0, 0)` when returning to 360, and sync `renderer.setSize` via `ResizeObserver`.
- Always attach a `webglcontextlost` listener (`event.preventDefault()`) and render a calm retry/fallback UI instead of crashing silently.

## 2. Color Fidelity & Texture Quality

- **Set `renderer.outputColorSpace = SRGBColorSpace` and `renderer.toneMapping = NoToneMapping`** when rendering equirectangular photographs. Filmic tone mappers (`ACESFilmicToneMapping`) compress bright indoor walls and daylight windows into flat grey mud.
- Set `texture.colorSpace = SRGBColorSpace` on every panorama texture and Canvas-generated hotspot sprite.
- Enable mipmaps (`LinearMipmapLinearFilter`), `magFilter = LinearFilter`, and cap `anisotropy = renderer.capabilities.getMaxAnisotropy()`.
- Cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` to avoid blowing fill-rate on 3x/4x mobile screens.
- Always configure `textureLoader.setCrossOrigin('anonymous')` and enable CORS headers (`Access-Control-Allow-Origin: *`, `GET`/`HEAD`) on external object storage buckets so textures never trigger tainted-canvas errors.

## 3. Three-Tier Progressive Texture Loading

Never block navigation on a multi-megabyte panorama download:

1. **Tier 0 (Instant, 0 KB network):** Generate a lightweight procedural equirectangular Canvas texture displaying the room label, compass headings (`N 0°`, `E 90°`, `S 180°`, `W 270°`), ceiling/floor gradient, and subtle floor grid. This also lets teams build and test full navigation graphs before photography is complete.
2. **Tier 1 (Fast preview, ~15-60 KB WebP):** Load the low-resolution thumbnail (LQIP) immediately.
3. **Tier 2 (Full resolution, target <= 1.8 MB WebP 4K):** Stream the full panorama in the background and swap seamlessly once decoded.

**Mandatory race-condition guard:** Every async texture callback must check that the target node is still active (or still the pending transition node) before writing to the material:

```js
textureLoader.load(thumbUrl, (tex) => {
  if (this.currentNode?.id !== nodeId) {
    tex.dispose(); // Prevent leaking orphaned GPU memory
    return;
  }
  applyTexture(tex);
});
```

**Anti-choke prefetch rule:** Do not eagerly prefetch all outgoing corridor panoramas on multi-way intersections. Trigger high-resolution prefetch only on intentional user cues (`pointerenter`, `touchstart`, or imminent navigation).

## 4. Heading-Preserving Street View Transitions

Crossfading between unaligned panoramas feels disorienting. Align the incoming sphere before starting the transition:

1. Compute the viewer's current world heading: `worldHeading = yawToMapBearing(currentYaw, prevNorthOffset)`.
2. For same-floor directional clicks, compute the target yaw that preserves that world heading: `expectedNextYaw = mapBearingToYaw(worldHeading, nextNorthOffset)`.
3. Rotate the inner translucent `transitionSphere` (`depthWrite: false`, slightly smaller radius than the primary sphere) by `degToRad(expectedNextYaw - currentYaw)` so doorways visually line up during the blend.
4. Ease the camera forward along the clicked hotspot vector (`cubic-out`, ~400-500 ms), add a subtle FOV warp (`sin(progress * Math.PI) * 12`), and fade `transitionMaterial.opacity` from `0` to `1`.
5. If rapid consecutive clicks interrupt a transition, immediately reset camera position, FOV, rotation, and `transitionSphere.visible = false` before starting the next move.
6. On completion, if the full texture has not finished downloading yet, swap to the thumbnail or procedural fallback rather than leaving the previous room's photo stuck behind the new node's hotspots.

## 5. True LRU Texture Cache (Not FIFO)

A plain JavaScript `Map` evicting `map.keys().next().value` is **FIFO**, not LRU: revisiting an older room does not move it to the back, so hot textures get disposed prematurely.

- On cache **get (hit)**: delete and re-insert the key so it moves to most-recently-used position.
- On cache **set (eviction)**: delete the oldest entry and call `oldTexture.dispose()`.
- Keep cache size tight on mobile (typically **3-4 full panoramas** in VRAM).
- When replacing `material.map` directly, dispose the previous texture **only** if it is not currently stored in the LRU cache.
- Use `LruCache` from `scripts/spatial-math.mjs` directly or mirror its contract.

## 6. Clean Teardown (`destroy()`)

Whenever a viewer can be unmounted, recreated, or swapped (SPA routes, React StrictMode, admin tabs), expose a `destroy()` method that:
- Cancels the `requestAnimationFrame` loop (`cancelAnimationFrame(rafId)`).
- Removes every `window` and container event listener (`mousemove`, `mouseup`, `touchmove`, `touchend`, `keydown`, `resize`, `wheel`, `click`).
- Disconnects `ResizeObserver`.
- Disposes all hotspot sprites, canvas textures, geometries, materials, cached textures, and `OrbitControls`.
- Calls `renderer.dispose()` and removes `renderer.domElement`.
