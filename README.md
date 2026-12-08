# Savory Snacks · Rodrigo Salgados

**[View live](https://wesleymsqt.github.io/landing-rodrigo-salgados/)**

Landing page for **Rodrigo Salgados**, a real business that sells Brazilian fried snacks (*salgados*) by the hundred (*cento*) for parties and events. Orders are placed on the client's own ordering site ([rodrigo-salgados.netlify.app](https://rodrigo-salgados.netlify.app/)), so every primary call to action on this page points there. The site copy is in Brazilian Portuguese.

Prices, hours, delivery options, the WhatsApp number and the Instagram handle were taken from the ordering site and the client's Instagram profile. Nothing else is invented: the pickup address is left empty and the testimonials are marked as illustrative until real ones are provided.

The hero tells the pitch in 3D: a hundred procedural snacks (coxinhas, cheese balls and kibbehs) float above an empty cardboard box. Scrolling drops them into the box one by one while a counter goes from 0 to 100. When the box is full, the copy changes to "Isso é um cento." with the price and an order button.

| Desktop | Mobile |
| --- | --- |
| ![Hero on desktop](assets/preview-desktop.jpg) | ![Hero on mobile](assets/preview-mobile.jpg) |

![The full box at the end of the hero](assets/preview-box.jpg)

## Sections

1. **Interactive 3D hero**: "Salgado quentinho, na hora que você marcar.", the two headline prices, "Fazer meu pedido" (ordering site) and "Ver todos os preços". Scroll fills the box; the end state shows the cento price and a second order button.
2. **Ribbon**: a marquee with the real selling points (cento, meio cento, baked snacks, delivery or pickup, cards accepted, 6 a.m. to 7 p.m.).
3. **Prices**: menu cards with the exact pricing rules from the ordering site (R$ 45 per hundred, R$ 25 per fifty, R$ 65 per hundred baked, R$ 0.60 each under fifty) and the R$ 8 customization fee.
4. **How to order**: the four steps of the ordering site (quantity, day and 1-hour slot, delivery or pickup, confirm on WhatsApp with the slot held for 2 hours).
5. **Why us**: the client's own tagline ("O melhor salgado da região"), four differentiators, a photo slot with the badge as fallback and a rotating "06h às 19h" stamp.
6. **Social proof**: Instagram card and three testimonials (illustrative, flagged on the page while `CONFIG.demo` is `true`).
7. **FAQ**: native `<details>` answered only with facts from the ordering site.
8. **Final CTA**: "Seu cento, na hora certa." with the ordering site and WhatsApp.
9. Footer with the client's ©, contacts and the "Designed & developed by wm." credit; floating WhatsApp button.

## Visual identity

Based on the client's existing badge and ordering site, and on the food references the client shared (bold display type, warm colors, menu cards, sunburst backgrounds).

- **Palette (from the brand):** roasted brown `#1b1109` / `#2b1a0e`, orange `#f28c1b`, egg-yolk yellow `#ffc933`, wine red `#8f2415`, cream `#faf3ea`. `#a8530a` is used for small orange text on cream to keep AA contrast.
- **Typography:** **Bricolage Grotesque** (variable: weight, width 75–100 and optical size) for every heading, and **DM Sans** for text. Both already appear on the ordering site, so the two sites feel like one brand. Headlines use the condensed width at weight 800 with tight tracking; smaller headings open up the width axis for readability. No thin serifs or small italics. The hero lines reveal from masks with extra padding so accents, commas and ascenders are never clipped (checked in Playwright).
- **Logo:** the badge was redrawn as clean vector art (`assets/logo.svg`): sunburst disc, cream chef hat, wine ribbon with "RODRIGO SALGADOS" converted to outlines (no font dependency) and three stars. `assets/favicon.svg` is a simplified version without the lettering, legible at 16 px.

## Techniques

- Fully procedural scene (no GLB). Coxinhas and kibbehs are `LatheGeometry` profiles, cheese balls are icosahedra; all of them get value-noise displacement along the normals so they look hand-shaped.
- One `MeshStandardMaterial` for all fried snacks with canvas-generated crumb textures (color speckles plus a bump map); per-instance colors tint each type. Three `InstancedMesh` objects hold the 100 snacks.
- Each snack has a start position in a floating cloud, a slot in the box (70 on the bottom layer, 30 on top) and a resting rotation. Scroll progress drives a staggered fall with an arc and a quaternion slerp from spinning to resting; the counter reads how many have landed.
- Shader-based particles: flour dust drifting in the air, and steam rising from the box once it is full.
- The camera tilts from a front view to a top-down view of the box. `setViewOffset` moves the scene to the right on desktop (text on the left) and down on mobile.
- Lenis is synced with ScrollTrigger on a single `gsap.ticker` loop, which also renders the scene. The hero uses CSS `position: sticky` in a 300vh section (240vh on mobile).

## Performance and accessibility

- `pixelRatio` capped at 2 (1.5 on mobile). Lite mode (mobile or ≤4 CPU cores): lower geometry detail, smaller textures, fewer particles, no antialiasing. Rendering pauses when the hero leaves the viewport or the tab is hidden.
- Tested in headless Chromium with software GL (SwiftShader): no console errors, no horizontal overflow at 390, 1200, 1366 and 1440 px wide, and the hero title masks do not clip any glyph. SwiftShader renders on the CPU, so measure the real FPS on a GPU.
- `prefers-reduced-motion`: no Lenis, no sticky scroll, no animation; the full box renders once.
- Static fallback (the badge) when WebGL is unavailable; the page still works if GSAP fails to load.
- `dispose()` of geometries, materials, textures and the renderer, `ScrollTrigger.kill()` and `lenis.destroy()` on `pagehide`.
- All text is real HTML. Visible focus rings, skip link, keyboard-friendly FAQ.

## Placeholders to fill in

Everything to edit is in [`main.js`](main.js) (`CONFIG`) and [`index.html`](index.html).

| What | Where | Status |
| --- | --- | --- |
| Ordering site | `CONFIG.orderUrl` | Confirmed |
| WhatsApp (digits with country and area code) and label | `CONFIG.whatsapp`, `whatsappLabel` | Confirmed (from the ordering site) |
| Instagram | `CONFIG.instagram` | Confirmed |
| Pickup address / city served | `CONFIG.address` | **Pending** |
| Real photo of the snacks | `assets/fotos/salgados.jpg`, then `CONFIG.photos = true` | **Pending** |
| Real, authorized testimonials | `.quotes` in `index.html`, then `CONFIG.demo = false` | **Pending** |
| Flavors of the snacks | not shown (the ordering site does not list them) | **Pending** |

If prices change on the ordering site, update the price cards, hero chips, FAQ and meta description in `index.html`.

## Structure

```
landing-rodrigo-salgados/
├── index.html      # markup, meta/OG tags, import map
├── style.css       # tokens, type system, layout, responsive rules
├── main.js         # CONFIG, Lenis + GSAP/ScrollTrigger, UI, counter
├── scene.js        # Three.js scene: procedural snacks, box, particles
├── assets/         # logo, favicon, og-image, previews, fotos/
├── .nojekyll
└── LICENSE
```

## Stack

- [Three.js](https://threejs.org/) 0.170.0 (ES modules via import map)
- [GSAP](https://gsap.com/) 3.12.5 + ScrollTrigger (UMD)
- [Lenis](https://lenis.darkroom.engineering/) 1.1.13 (UMD)
- Google Fonts: Bricolage Grotesque, DM Sans

No build step. Everything loads from jsDelivr.

## Run locally

Any static server works (ES modules don't load from `file://`):

```bash
npx serve .
# or
python -m http.server 8000
```

## Deploy on GitHub Pages

1. Push to `main` in the `landing-rodrigo-salgados` repository.
2. Settings → Pages → Deploy from a branch → `main` / root.
3. The site is served at `https://wesleymsqt.github.io/landing-rodrigo-salgados/` (the OG image uses this absolute URL).

## License

Code under [MIT](LICENSE). The Rodrigo Salgados name, logo and content belong to the client. Design and development by [wm.](https://wesleymsqt.github.io/my-portfolio/)
