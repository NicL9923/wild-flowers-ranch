# Agent guidance

Work at the repository root. Use the Node.js baseline in [.node-version](.node-version)
or a newer patch within the supported range in [package.json](package.json).
See [development and verification](README.md#development) for setup and full checks.

- Run `npm run typecheck` for strict TypeScript checks. Oxlint's type-aware
  rules also use tsrs. Never install `oxlint-tsgolint`. Missing tsrs must fail loudly.
- Run `npm run build` before committing. Run `npm run verify` and
  `npm run test:browser` before opening a PR.
- Husky and lint-staged run Oxfmt and Oxlint on staged changes.
  Import order is React, third-party, local.
- Preserve Golden Hour's artwork, colors, typography, and composition unless
  Nicolas requests a redesign. CSS custom properties own the design tokens.
- Keep the family section navigable without JavaScript. Honor reduced motion
  in CSS and scene interactions. Test observable behavior.
- Keep archived prototypes in `design/` out of production and automated checks.
- GitHub Actions verifies PRs and deploys pushes to main. Never push directly
  to main. Deployment requires authorization. See [hosting](docs/hosting.md).
