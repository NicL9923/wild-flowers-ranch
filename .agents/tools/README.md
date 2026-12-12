# Repository tools

- `npm run typecheck`, `npm run lint`, and `npm test` run individual checks.
- `npm run format` and `npm run lint:fix` apply formatting and lint fixes.
- `npm run test:browser` runs [landing page checks](../../browser/landing.spec.ts) against the most recent build. Append `-- --grep "scene controls"` to check just the motion and lighting controls.
- `check-concepts.js`: Playwright CLI checks for the standalone concept gallery, responsive layouts, navigation, scene controls, and reduced motion; saves review screenshots in `.playwright-cli/`.

Run with Vite listening on port 5173:

```bash
npx --yes --package @playwright/cli playwright-cli open http://localhost:5173/design/concepts/index.html
npx --yes --package @playwright/cli playwright-cli run-code --filename .agents/tools/check-concepts.js
```
