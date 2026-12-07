# Hosting option: VPS with Coolify

Research written 2026-11-07. Decision: not now; revisit when Phase 2 (API + DB) starts. The live site stays on Cloudflare Workers Static Assets (free).

## Context

grvv.me is live as a static Next.js export on Cloudflare Workers (free). Phase 2 adds a Hono API, Postgres + pgvector, R2 uploads, and an admin panel; Phase 3 adds AI features. The question: what would it look like to run this on a VPS managed by Coolify instead of (or alongside) Cloudflare's free tiers?

## What Coolify is

Open-source, self-hosted PaaS (Apache 2.0, free, no feature limits). You rent one Linux VPS, run one install script, and get a web dashboard that does git-push deploys, Docker builds, a reverse proxy (Traefik by default, Caddy optional) with automatic Let's Encrypt certs, one-click databases (Postgres 16/17/18, a **pgvector image**, Redis, etc.), scheduled backups to S3-compatible storage (Cloudflare R2 has an official guide), and a web terminal. Coolify Cloud ($5/mo) only hosts the control plane; you still bring your own server. Self-hosting the control plane on the same VPS is the normal single-box setup.

## Server: what to rent

| Need | Figure |
|---|---|
| Coolify minimum | 2 vCPU, 2 GB RAM, 10 GB disk |
| Realistic for Coolify + Postgres + API + Next.js build on the box | 4 GB RAM |
| Next.js production build peak RAM | roughly 1.5–3 GB (third-party figure) |

Provider notes (prices move, verify at checkout):

- **Hetzner** — Regular Performance line from about €6.49/mo plus €0.50/mo for a public IPv4. The cheaper Cost-Optimized line (CX23, 2 vCPU/4 GB) has had two price rises in 2026 and is often "currently not available". **Singapore** location exists (closest to India, ~60–90 ms) but ships only 1 TB traffic vs 20 TB in Europe and has limited capacity. Backups add ~20 % of the server price; snapshots are billed per GB.
- **Contabo** — from about $6/mo on a long commitment, more month-to-month. Has a **Mumbai** region. Reputation: more RAM per euro, weaker network consistency.
- **Oracle free ARM** — exists but capacity is unreliable; don't plan around it.

Realistic bill: **€7–8/mo (~₹700, ~$8)** for a 4 GB box with IPv4, before optional backups. The earlier "$5/mo" estimate in chat was out of date.

## How each piece would be managed

### One-time setup (about an hour)
1. Create the VPS (Ubuntu LTS), add your SSH public key at creation, enable the **provider firewall** (Hetzner Cloud Firewall is free): allow 22 from your IP only, 80 and 443 from anywhere (or Cloudflare IPs only), and temporarily 8000 from your IP.
2. SSH in, `curl -fsSL https://cdn.coollabs.io/coolify/install.sh | bash`. Installs Docker, creates `/data/coolify`, starts the dashboard on port 8000.
3. **Immediately** open `http://<ip>:8000` and create the admin account. Whoever hits that page first becomes root-level admin.
4. Give the dashboard a domain (e.g. `coolify.grvv.me`, DNS-only or proxied), let it get a cert, then close port 8000/6001/6002 in the firewall and bind them to localhost via the documented `docker-compose.custom.yml` override.
5. Back up `/data/coolify/source/.env` (contains `APP_KEY`; without it, restored secrets are unreadable).

### Cloudflare in front
- DNS for `api.grvv.me` (and the site, if moved) points at the VPS, **proxied** (orange cloud).
- TLS between Cloudflare and the box: either a **Cloudflare Origin Certificate** installed in Coolify's proxy with SSL mode **Full (strict)** (documented), or a **Cloudflare Tunnel** so the box exposes no inbound 80/443 at all (documented; Coolify recommends one tunnel through its proxy rather than one per app).
- Docker-published ports bypass plain UFW. Use the provider firewall, not just UFW.

### Deploying apps
- Connect the **GitHub App** once; it scopes access to chosen repos and sends push + PR webhooks. The dashboard must be reachable from GitHub for webhooks (or restrict to GitHub's published hook IP ranges).
- Per app: pick repo + branch, **base directory** (`apps/api`, `apps/web`) for the monorepo, and a build pack: Nixpacks (auto-detect), Dockerfile, or Docker Compose.
- **Auto deploy on push** and **preview deployments per PR** are supported.
- Build location choice:
  - *Build on the VPS* (default). Simple; risk is OOM (exit code 137) during a Next.js build on a 4 GB box while Postgres runs.
  - *Build in GitHub Actions, push to GHCR, Coolify pulls the image* (documented path: GitHub Container Registry access is configured separately from repo access). Recommended for Next.js; keeps the VPS cool and makes deploys a quick image pull.
- Next.js on Coolify needs `output: 'standalone'`, `HOSTNAME=0.0.0.0`, and `NEXT_PUBLIC_*` vars marked as **build-time** variables.

### Database
- Create Postgres from the dashboard, choosing the **pgvector** image (separate from the plain and Supabase variants). Internal-only by default; apps reach it over the Docker network, no public port.
- **Scheduled backups**: `pg_dump` on a cron (e.g. daily), uploaded to **Cloudflare R2** via the S3 setting (R2 endpoint `https://<account-id>.r2.cloudflarestorage.com`). Set **retention limits** or every dump is kept forever. This is logical dump, not point-in-time recovery.
- Volume (service) backups also exist for file data.

### Backing up Coolify itself
- Coolify dumps its own DB daily at midnight by default to `/data/coolify/backups/`, optionally to the same R2 bucket. Plus the saved `APP_KEY`. Restore = fresh server, install Coolify, restore that dump + `.env`, re-add the server. Test this once.
- Optional: provider snapshot/backup (~20 % extra) for whole-disk rollback.

### Ongoing upkeep (what you own)
- Coolify updates: one click in the dashboard (it can take a DB backup first). Read release notes; no 2026 reports of breaking upgrades were found, but it is a fast-moving project.
- OS updates: `unattended-upgrades` for security patches; reboot occasionally.
- Watch disk (Docker images/logs grow) and RAM in the dashboard; Coolify warns when builds make the box unresponsive.
- Uptime monitoring: free tier of UptimeRobot/Better Stack pointed at `alerts@grvv.me`.
- Single box = single point of failure. If it dies, the API/admin die until restored (~30–60 min from backups if practised).

## Recommended shape if you go this way (Phase 2)

**Hybrid**: keep the static site on Cloudflare Workers (free, global cache, survives a VPS outage); run **Hono API + Postgres/pgvector (+ Redis if needed)** on the Coolify VPS behind the Cloudflare proxy at `api.grvv.me`; images in R2; DB and Coolify backups to R2. Build images in GitHub Actions. Moving the Next.js app onto the VPS to regain SSR/ISR stays a later option.

Cost: ~€7–8/mo. Gain: no free-tier caps, no cold starts, pgvector without Neon, no non-commercial clause, and a genuine "I run my own infra" portfolio story.

**Timing**: no benefit until the API exists. Rent the box when Phase 2 starts, not before.

## Sources
- Coolify install requirements: https://coolify.io/docs/get-started/installation
- Coolify firewall guidance: https://coolify.io/docs/knowledge-base/server/firewall
- Coolify self-backup: https://coolify.io/docs/knowledge-base/how-to/backup-restore-coolify
- Coolify GitHub integration overview: https://coolify.io/docs/knowledge-base/git/github/integration
- Coolify + Cloudflare origin cert: https://coolify.io/docs/knowledge-base/cloudflare/origin-cert
- Coolify + Cloudflare tunnel (full TLS): https://coolify.io/docs/knowledge-base/cloudflare/tunnels/full-tls
- Coolify Postgres with backups (pgvector image, S3/R2): https://coolify.io/self-host-postgres-with-backups
- Coolify pricing (Cloud $5/mo, self-host free): https://dev.to/beton/coolify-pricing-teardown-2026-5675
- Hetzner cloud overview and locations: https://www.hetzner.com/cloud/
- Hetzner IPv4 pricing: https://docs.hetzner.com/cloud/servers/overview/
- Hetzner 2026 price changes: https://www.bitdoze.com/hetzner-cloud-cost-optimized-plans
- Contabo vs Hetzner: https://valebyte.com/blog/hostinger-vs-contabo-vs-hetzner-budget-vps-in-2026/
- Next.js on Coolify memory/standalone notes: https://lumadock.com/tutorials/deploy-nextjs-on-coolify
