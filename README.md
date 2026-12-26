# BatchCert — DevOps & Containerized Release Setup

[![CI/CD Build, Container Test & Release Gate](https://github.com/tayyab-anjum/CertificateEngine/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/tayyab-anjum/CertificateEngine/actions/workflows/ci-cd.yml)

**Live Production Site:** https://batchcert.tech  
BatchCert is a client-side React + Vite bulk certificate generator (Excel/CSV + PNG/PDF templates) packaged with a reproducible multi-stage Docker runtime, Nginx health checks, structured logs, smoke tests, and a GitHub Actions CI/CD pipeline.

---

## 1. Architecture & Container Configuration

| Component | File | Purpose |
|---|---|---|
| Multi-stage build | [Dockerfile](Dockerfile) | Stage 1 (`node:22-alpine`) runs `lint`, `test`, `build`. Stage 2 (`nginxinc/nginx-unprivileged:1.27-alpine`) serves `dist/` as non-root user `nginx` on port `8080`. |
| Web server & logs | [nginx/default.conf](nginx/default.conf) | Exposes `/healthz`, streams structured JSON access logs to `stdout` and errors to `stderr`, serves hashed assets with immutable cache, and applies security headers. |
| Test compose | [docker-compose.yml](docker-compose.yml) | Reproducible single-command test deployment with environment variables and healthcheck. |
| Environment template | [.env.example](.env.example) | Documents `APP_PORT`, `APP_ENV`, and `HEALTHCHECK_PATH`. |
| Smoke verification | [scripts/smoke-test.mjs](scripts/smoke-test.mjs) | Verifies HTTP `200` and content markers across `/healthz`, app root, SEO/policy pages, `ads.txt`, `sitemap.xml`, and `llms.txt`. |
| CI/CD pipeline | [.github/workflows/ci-cd.yml](.github/workflows/ci-cd.yml) | Runs checks, builds container, verifies `healthy` status + smoke test + `503` failure simulation, and publishes release gate summary. |

### Environment Variables ([.env.example](.env.example))
- `APP_PORT` (default `8080`): Host port mapped to container port `8080`.
- `APP_ENV` (default `test`): Target environment label (`local`, `test`, `production`).
- `HEALTHCHECK_PATH` (default `/healthz`): Endpoint probed by Docker `HEALTHCHECK` and smoke tests.

---

## 2. Quick Start (Reproducible Test Deployment)

### Option A — Docker / Docker Compose (Recommended)
```bash
cp .env.example .env
docker compose up -d --build
```

Verify container health, HTTP response, and logs:
```bash
# 1. Confirm Docker HEALTHCHECK reports (healthy)
docker compose ps

# 2. Probe the health endpoint directly
curl -i http://127.0.0.1:8080/healthz
# Expected: HTTP/1.1 200 OK -> {"status":"ok","service":"batchcert"}

# 3. Run automated route smoke tests
npm run smoke-test -- --url http://127.0.0.1:8080

# 4. Inspect structured JSON access logs & warnings
docker compose logs --tail 50 batchcert
```

Tear down cleanly:
```bash
docker compose down
```

### Option B — Local Node Verification (Without Docker)
```bash
npm ci
npm run lint
npm test
npm run build
npx vite preview --port 8080
# In a second terminal:
npm run smoke-test -- --url http://127.0.0.1:8080 --skip-healthz
```

---

## 3. Verifying Health Check Failure Behavior

The `/healthz` endpoint in [nginx/default.conf](nginx/default.conf) actively verifies that the built bundle (`/usr/share/nginx/html/index.html`) exists before reporting healthy:

```bash
# Simulate a broken artifact / failed build inside a disposable container
docker run -d --name batchcert-fail-test -p 18080:8080 \
  --entrypoint /bin/sh batchcert:test \
  -c "rm -f /usr/share/nginx/html/index.html && exec nginx -g 'daemon off;'"

curl -i http://127.0.0.1:18080/healthz
# Expected: HTTP/1.1 503 Service Unavailable
# Body:     {"status":"unhealthy","service":"batchcert","reason":"missing index.html"}

docker rm -f batchcert-fail-test
```

When `/healthz` fails 3 consecutive probes (`retries: 3`, `interval: 15s`), Docker marks the container `unhealthy` and the CI/CD pipeline halts release promotion.

---

## 4. Diagnosed Deployment Issues & Verified Fixes

### Issue 1: External PDF.js CDN Worker Causing Offline/CSP Failures
- **Symptom:** Uploading a PDF certificate template depended on `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${version}/pdf.worker.min.mjs`. On strict corporate firewalls, adblockers, or offline/CSP-enforced hosts, PDF rendering failed even though the rest of the app was client-side.
- **Root cause:** [src/utils/pdfTemplateLoader.js](src/utils/pdfTemplateLoader.js) pointed `GlobalWorkerOptions.workerSrc` at an unpinned third-party CDN URL instead of the locally installed `pdfjs-dist` package.
- **Fix:** Switched to Vite's local asset URL import (`import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'`) and permitted `worker-src 'self' blob:` in [public/_headers](public/_headers).
- **Verification:** `npm run build` now emits `dist/assets/pdf.worker.min-*.mjs` inside the self-contained container image, `npm run lint` passes with 0 errors, and PDF loading no longer calls external CDNs.

### Issue 2: `www` Subdomain Redirect & Content-Security-Policy Mismatch
- **Symptom:** Google Search Console and AdSense verification hit `301` redirects on `www.batchcert.tech`, while strict CSP rules risked blocking Google Fonts / AdSense consent scripts on static pages.
- **Fix:** Standardized canonical URLs, `sitemap.xml`, and `robots.txt` on `https://batchcert.tech/`, updated [public/_headers](public/_headers) CSP directives, and added [scripts/smoke-test.mjs](scripts/smoke-test.mjs) to check every static route (`/privacy/`, `/about/`, `/ads.txt`, `/sitemap.xml`) before release.

---

## 5. CI/CD Deployment Checklist for Production

Run and confirm before promoting a release from `test` to `production`:

- [ ] **Code Quality & Tests:** `npm run lint` (0 errors) and `npm test` pass in CI (`quality-and-build`).
- [ ] **Clean Container Build:** `docker build` succeeds cleanly from lockfile (`npm ci`) with no uncommitted local artifacts.
- [ ] **Health & Readiness:** Container starts as non-root user `nginx` on port `8080` and Docker `HEALTHCHECK` reaches `healthy` within 30s (`GET /healthz` returns `200`).
- [ ] **Smoke Tests:** `node scripts/smoke-test.mjs` confirms HTTP `200` on `/`, all SEO/legal static pages, `/ads.txt`, `/sitemap.xml`, and `/llms.txt`.
- [ ] **Log Inspection:** `docker logs` shows normal JSON request logs (`status: 200`) and zero `emerg`/`error` entries in `stderr`.
- [ ] **Security Headers:** Confirm `X-Frame-Options`, `X-Content-Type-Options`, and `Referrer-Policy` headers are present (`curl -I http://127.0.0.1:8080/`).

---

## 6. Rollback Triggers & Rollback Steps

**Trigger an immediate rollback if any of these occur after deployment:**
1. `/healthz` returns `503` or Docker reports `unhealthy` after startup.
2. `npm run smoke-test` fails on `/` or any legal/SEO route (`/privacy/`, `/ads.txt`, `/sitemap.xml`).
3. Container `stderr` logs show repeated `5xx` errors or missing hashed asset `404`s under `/assets/`.
4. Browser verification shows JS runtime errors or broken PDF/Excel/PNG export in the core workflow.

**Rollback procedure:**
```bash
# Container / Docker rollback to previous verified commit tag
git log -n 5 --oneline
docker tag batchcert:<previous-good-sha> batchcert:test
docker compose up -d --no-build

# Or revert commit and let CI re-verify before Vercel/host redeploys
git revert <bad-commit-sha>
git push origin main
```
