# qurl marketing

The product-owned Next.js App Router marketing site exports static files to
`apps/marketing/out` for the qurl web origin. The legacy `/products/qurl/` path remains available.

From the qurl repository, `docker compose -f docker-compose.yml -f
docker-compose.dev.yml up --build` builds both the qurl app and the marketing
site into the existing web service. The marketing page is at `https://localhost:3000/`; `/register` and `/login` use Passage, and the signed-in studio is at `/product`.

For a standalone marketing build, set `NEXT_PUBLIC_QURL_APP_URL` to the
absolute URL of the qurl app and run `pnpm --filter @haiven/qurl-marketing
build`. This value is baked into the static export. Set it to the correct
public application URL in deployment builds. The Compose default targets the
local HTTPS app only.

The background vector is generated from the Compass fabric rule with qurl colors.
