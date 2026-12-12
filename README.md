# Wild Flowers Ranch

Golden Hour is the family landing page for Kim, Isa, Maya, and Nicolas. The build
renders the prairie, ranch house, campfire, and family section as static HTML.
React adds blue hour and motion controls when JavaScript is available.

## Development

Use the Node.js version in [.node-version](.node-version). The supported range is
in [package.json](package.json). Run these commands from the repository root.

```bash
npm ci
npm run dev
```

Open [the development site](http://localhost:5173/). To check a release locally,
run both commands below. The browser suite needs Google Chrome installed.

```bash
npm run verify
npm run test:browser
```

The first command checks formatting, lint, tests, types, and the production build.
The second starts Wrangler locally on port 8799, exercises the built site and
branded 404, and saves screenshots in `test-results/`. Rebuild after source changes.
See [repository tools](.agents/tools/README.md) for narrower checks.

## Hosting and artwork

Cloudflare Workers Static Assets serves `dist/`. See [hosting notes](docs/hosting.md)
for domain checks, deployment, and rollback.

[Image prompts and provenance](docs/landing-image-prompts.json) document the
imagined ranch scene. The original prototypes in `design/` are archived and
excluded from production builds.
