# Cardevo portfolio correction — 10 December 2026

Scope: adjust existing home hero, project books and collaborations, in PL and EN. No unrelated redesign, new paid service, new animation library or production release.

- Existing `InteractiveImageAccordion` is the project’s documented adaptation of the 21st.dev interaction; preserve the existing implementation and native drag/touch/keyboard behavior. No external code imported.
- Existing `HomeStudio.module.css` keyframes `heroDriftStar` and `sitePreviewGlimmer` are reused for the transparent Wallet asset. Existing site-specific cutout polygon is moved out of the book into the hero. Native CSS; no new dependencies.
- Existing `cardevo-website-r2.jpg` is a real 29 November capture, reviewed visually: no privacy banner. The current live page's headline and card content were verified on 10 December. This is not a newly captured 10 December image; refresh it from a real browser before release if the full new screen is required.
- Existing official `public/images/brands/cardevo.svg` is used in the collaboration marquee. Book mark is the same compact text style as B-CRM/Motomizer.
- Use the release checklist and AGENTS.md section 6. Review browser screenshots and measured performance before merge. 
