# Hosting

Golden Hour is a Vite static build on Cloudflare Workers Static Assets.

- Worker: `wild-flowers-ranch`.
- Custom domains: `https://wildflowersranch.com` and `https://www.wildflowersranch.com`.
- Fallback URL: `https://wild-flowers-ranch.nicl9923.workers.dev`.
- Configuration: `wrangler.jsonc`.
- Published directory: `dist/`.
- Missing paths return `public/404.html` with HTTP 404.

## Verify the domains

Run `dig NS wildflowersranch.com +short` and confirm both `bob.ns.cloudflare.com`
and `irena.ns.cloudflare.com`. The apex and www hostnames each serve the site
directly. Check for HTTP 200 on both and the branded HTTP 404 on a missing path.

```bash
curl -I https://wildflowersranch.com/
curl -I https://www.wildflowersranch.com/
curl -i https://wildflowersranch.com/missing/trail
```

## Automated deployment

`.github/workflows/deploy.yml` checks pull requests and deploys `main` after the
[release checks](../README.md#development) pass. Repository secrets are `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. No credential belongs in the repository.

## Local deployment

On NicolasDESKTOP, the existing shared Cloudflare credential file has `CF_PAT` and
`CF_ACCT_ID`. Load and map them without printing their contents:

```bash
set -a
source /home/nicolas/dev/.resources/generalpats.env
set +a
CLOUDFLARE_API_TOKEN="$CF_PAT" CLOUDFLARE_ACCOUNT_ID="$CF_ACCT_ID" npm run deploy
```

`npm run deploy` builds and publishes the site. Run the release checks first. To check
asset routing locally after building, use `npm run preview:cloudflare`.

Inspect versions with `npx wrangler deployments list`. Restore a previous version
with `npx wrangler rollback VERSION_ID` using the same credential mapping.
