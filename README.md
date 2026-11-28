# qurl

**QR codes for people who do not want weird redirects, ransom analytics, or ugly little checkerboards.**

qurl is an open-source QR code creation platform for generating beautiful, reliable, production-ready QR codes. The current web studio uses an account-backed QR creation flow with direct destination encoding, strong design customization, print-ready exports, optional accounts, and saved QR project management.

The core promise is simple:

**If a user creates a direct QR code for `https://example.com`, the QR code points to `https://example.com`.**

No surprise short links.
No forced redirect domains.
No tracking unless the user explicitly chooses it.

---

## Current web routes

The Docker web origin serves qurl marketing at `/`, qurl-branded Passage registration and login at `/register` and `/login`, and the signed-in QR studio at `/product`. The legacy `/products/qurl/` marketing mount remains available. The QR payload remains a direct destination even though the studio now requires an account.

## Why qurl exists

Most QR code generators look free until the moment you need the file, the analytics, the edit button, or the truth about where the QR code actually points.

qurl is different:

- Signed-in users can create and download QR codes without a paid plan.
- Direct QR codes point directly to the destination the user enters.
- QR designs can be customized with colors, logos, dots, markers, frames, and templates.
- Production exports should be clean, predictable, and scannable.
- Passage provides sign-in for the qurl web studio.
- Tracking is explicit, not sneaky.
- The product is open source and built to be understandable by humans and coding agents.

---

## MVP scope

The MVP is focused on the free creator experience first.

Included in MVP:

1. Account-backed static QR code creation and download
2. Account creation, saved QR codes, favorites, and project management
3. Advanced design studio, brand kits, templates, and reusable styles
4. QR code types and scan destinations
5. Export, print production, and asset delivery

Post-MVP:

- Self-managed tracking helpers
- Hosted dynamic QR codes
- Premium analytics
- Bulk QR generation
- Teams and workspaces
- Billing and subscriptions
- Admin and abuse prevention tooling
- Developer API, webhooks, CLI, and self-hosting polish
- AI-assisted creation and optimization

---

## MVP vertical slices

qurl should be built in vertical slices, not vague layers of unfinished infrastructure.

1. Signed-in direct URL QR creation
2. QR type registry and static payload types
3. Core design studio
4. Export production hardening
5. Account creation and anonymous-to-account handoff
6. Saved QR dashboard and project management
7. Saved QR editing, duplication, favorites, archive/delete, and re-download
8. Templates and reusable style presets
9. Optional tracking and dynamic QR foundations

---

## Foundation contract

qurl treats direct QR encoding as the product invariant.

For a direct URL QR, the encoded payload is the destination URL itself. It is not a qurl redirect URL, short link, analytics link, tracking URL, or any other hosted intermediary.

The first implementation package for that invariant is `@qurl/qr-core`.

---

## Repository layout

```text
apps/web                 Expo web app
backend                  Go API boundary
infra/azure              Terraform for Azure Container Apps deployment
packages/contracts       JSON Schema and OpenAPI contracts
packages/qr-core         Shared TypeScript QR payload domain core
packages/ui              Shared UI tokens
scripts                  Local bootstrap, dev, and check helpers
```

The current architecture is a modular monolith: shared TypeScript product/domain packages plus a small Go API boundary. The repo should stay boring here until Slice 1 is proven.

Architecture reference for humans and coding agents: [`docs/architecture.md`](docs/architecture.md).

---

## Local development

Prerequisites:

- Node.js 22+
- pnpm 11.22.0 via Corepack
- Go 1.26
- PowerShell 7+ for contract scripts on non-Windows systems

Bootstrap:

```powershell
corepack enable
pnpm install
```

### Dependency supply-chain policy

This workspace treats dependency installation as a security boundary. pnpm 11
enforces a one-day release-age delay, blocks exotic transitive sources, rejects
lockfile trust downgrades, and runs lifecycle scripts only for the explicit
`allowBuilds` list in `pnpm-workspace.yaml`. Do not bypass these settings with
`--ignore-scripts`, an unlocked install, or a second package manager. Any new
native build script must be reviewed and added to the allowlist deliberately.

The Metro dependency graph currently requires `image-size@1.2.1`. No upstream
release fixes GHSA-w3rx-r6r6-pgpr or GHSA-5p2g-fcmc-qvqq, so qurl carries the
minimal backport in `patches/image-size@1.2.1.patch`. Bounded regression tests
prove malformed ICNS, HEIF, and JXL box lengths cannot block the event loop.
The audit ignores apply only to those two patched advisories. Owner: qurl
maintainers. Expiry: 2026-12-31. Remove the patch and ignores as soon as Expo's
Metro graph consumes a fixed upstream release; CI must fail if the regression
tests or patch stop applying.

Run the Docker local runtime:

```powershell
pnpm run dev
```

This is the default development path. It runs the web and backend services through Docker Compose so the Go backend binary stays inside the container instead of appearing as a Windows `.exe`.

Stop the Docker runtime:

```powershell
pnpm run docker:down
```

Run the web app without Docker:

```powershell
pnpm run dev:web
```

Run the backend without Docker:

```powershell
pnpm run dev:backend
```

On Windows, the non-Docker backend path builds an ignored local binary at `.cache/bin/qurl-backend.exe` and runs it from there. Prefer Docker unless you are intentionally debugging the backend outside a container.

Run checks:

```powershell
pnpm run check
pnpm run check:backend
pnpm run check:contracts
```

First slice with containers:

```powershell
docker compose up --build
```

Then open:

- Web app: `https://localhost:3000`
- App health through the web origin: `https://localhost:3000/healthz`
- Preview API through the web origin: `POST https://localhost:3000/api/v1/qr/preview`
- Export API through the web origin: `POST https://localhost:3000/api/v1/qr/export`
- Direct URL compatibility API through the web origin: `POST https://localhost:3000/api/v1/direct-url/preview` and `POST https://localhost:3000/api/v1/direct-url/export`

The Docker web container terminates local HTTPS on `3000`, then proxies `/api/*` and `/healthz` to the backend service internally. The backend is still published at `http://localhost:8080` for direct debugging, but the browser app should use the same `https://localhost:3000` origin by default. If the web app and API are intentionally deployed on different public origins, set `EXPO_PUBLIC_QURL_API_BASE_URL` to the API base URL before building the web app.

For Azure, use the Terraform stack in `infra/azure`. It deploys one public Azure Container Apps web ingress, keeps the backend app internal to the same Container Apps environment, and sets `QURL_API_UPSTREAM` on the web container to `http://<backend-container-app-name>`. Azure terminates public TLS at ingress; the cloud web container listens on port `80`, while the local-only Compose override mounts the HTTPS nginx template and dev certificates.

Deployment details: [`infra/azure/README.md`](infra/azure/README.md).

---

## API versioning

Operational health is available at `/healthz`.

Versioned product APIs live under `/api/v1`. The OpenAPI contract uses `/api/v1` as its server URL, with paths relative to that prefix.

---

## Build order

1. Foundation Fix: README, CI, contracts, `qr-core`, and direct URL tests
2. Slice 1: URL input validation, direct payload generation, real preview, and export
3. Local Runtime: devcontainer, Docker Compose, and clean dev/check scripts
4. Deployment/IaC: only after the product invariant and clean local runtime are in place
