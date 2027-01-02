# Mirch — Interactive 3D Scroll Story

Standalone 6-chapter scroll-driven WebGL experience built by E-Cart Studio with **zero external JS CDN dependencies** (CSP-safe under `script-src 'self'`).

## Stack (Locally Bundled)
- **Three.js `0.188.0`** (`RoomEnvironment`, procedural PBR glass/enamel/wood, custom GLSL oil shader, raycaster)
- **GSAP `3.15.1` + `ScrollTrigger`** (entrance choreography & ticker sync)
- **Lenis `1.3.32`** (smooth momentum scroll; automatically disabled under `prefers-reduced-motion`)

## Chapters
1. **Intro (`#s1`)** — Lagoon enamel tray with curved Guntur chillies, garlic, star anise & peeking jar. Click **Tap the tray** (or the tray itself) for physics bounce.
2. **Slice (`#s2`)** — Teak chopping board + cursor-tracking santoku knife. Drag across chillies or press **Slice next** to spawn bouncing rings & seeds.
3. **Temper (`#s3`)** — Cast-iron kadhai with GLSL shimmering oil, bubbles, and steam. Hold **Hold the flame** (pointer or `Space`/`Enter`) to brown the garlic from pale cream to gold.
4. **Pick your trouble (`#s4`)** — Three-jar lineup (`Mitha`, `Mirch`, `Tabahi`) with cursor-tracking blinking 3D eyes, quantity stepper, and `localStorage` bag drawer (`SAVE20` promo for 20% off).
5. **Chaas. Not water. (`#s5`)** — Pouring buttermilk glass + ceramic plate that switches between 5 procedural food models (`Fried egg`, `Maggi`, `Dosa`, `Momos`, `Plain rice`).
6. **Better now? (`#s6`)** — Close-up jar finale with loop-back and chaas splash controls.

## Local Preview
From repository root:
```bash
python -m http.server 5500 --bind 127.0.0.1
```
Then open `http://127.0.0.1:5500/mirch/`.

## Verification
```bash
python tests/validate_site.py
```