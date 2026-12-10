# Hero decoding and 404

Scope: homepage headline in PL and EN, and the existing not-found component. No new routes, services, metadata, consent, analytics or contact changes.

Reference: owner-approved short scramble concept in chat and the fixed-glyph technique demonstrated by [React Bits Decrypted Text](https://reactbits.dev/text-animations/decrypted-text). Its source was inspected (blob 6f1aa63bc383c68bf7d95742674fc37a90c88122); this implementation uses the existing DOM heading and Build Crew lifecycle, not its package or code. No new dependencies or paid assets.

- 850 ms one-pass decode before the existing crew, same hero title and layout in both languages.
- Real H1 remains semantic text. Decorative glyph layer is aria-hidden and removed before crew starts. Resize, skip, reduced motion and hidden tabs fail open.
- 404 uses the existing silver/black design tokens, a bounded 780 ms glitch, and localised links. No infinite animation.
- Existing Build Crew opening/replay rules and navigation remain unchanged.

Release: require repository CI and preview inspection before merge; verify production after deployment. No conversion improvement or physical-device performance is claimed before measurement.
