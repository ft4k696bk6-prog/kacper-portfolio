# Bernecki Universe — premium visual pass

Based on 71d640b; isolated from main and the original world branch.
- Silver interface accents and orbital guides; planet-specific colors remain.
- Higher-resolution mipmapped surface detail, satin/gloss water and atmospheric rim.
- Stronger directional contrast, cool fill, higher-resolution shadows on non-low profiles.
- Sculpted instanced crowns, subtle vegetation color variation and bevels on prominent desktop buildings.
- No new dependencies, third-party assets, workflows, or changes to navigation, project data, discovery rules or flight paths.

Validation required: Vercel preview build, browser shader compilation and screenshots, physical GPU and iPhone frame pacing; run npm run typecheck and npm test locally. Previous branch's test results do not validate this pass.

## Camera and interface follow-up
- 360° control centers the active body and starts one deliberate 18-second revolution; repeat click, manual input or Escape stops it. Reduced-motion mode only reframes the globe.
- Home exploration occupies the full scene. The reset control restores the opening. Resize preserves orbit direction and tour framing.
- Pointer travel and multiple touches cannot trigger a landmark click on release.
- Geist typography replaces the editorial serif. Camera/geometry regression tests run before the Vercel build. Physical device and browser validation remain separate.
