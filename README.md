# Zarvan Consultancy Services — Website

Static React + Vite website for **Zarvan Consultancy Services**, configured to build into pure static HTML/CSS/JS files that run directly on **Apache** (no Node.js server required in production).

---

## Editing Website Content

All website content is organized into clean JSON files under `data/`:

- [`data/site.json`](./data/site.json) — company details, contact info, hero & intelligence telemetry, homepage sections, about page
- [`data/services.json`](./data/services.json) — the 6 advisory services, deliverables, and approach steps
- [`data/sectors.json`](./data/sectors.json) — the 6 sectors (`Mining & Minerals`, `Oil & Gas`, `Infrastructure & Civil Engineering`, `Water Resources`, `Energy & Renewables`, `Environment & Sustainability`) and focus areas
- [`data/projects.json`](./data/projects.json) — portfolio entries and filter tags
- [`data/insights.json`](./data/insights.json) — editorial articles and full body paragraphs

Static images are stored in `public/images/` and referenced as `/images/<filename>.jpg`. The logo is stored at `public/logo.png`.

---

## Local Development

Requirements: **Node.js 20+** (or 24+).

```bash
npm install
npm run dev
```

Run tests and type-checking:

```bash
npm test
npx tsc --noEmit
```

---

## Building Static HTML for Apache

Generate the production static bundle:

```bash
npm run build
```

This creates the `output/` directory containing:
- `output/index.html`
- `output/assets/` (bundled JS and CSS)
- `output/images/` (sector and article imagery)
- `output/logo.png`
- `output/favicon.svg`
- `output/robots.txt`
- `output/.htaccess` (Apache rewrite rules for clean client-side routes)

You can preview the static build locally with:

```bash
npm run preview
```

---

## Deploying to Apache

1. Run `npm run build`.
2. Upload **all contents** of `output/` (including the hidden `.htaccess` file) into your Apache document root (e.g. `public_html/` or `/var/www/html/`).
3. Ensure Apache has `mod_rewrite` enabled and `AllowOverride All` configured for the directory so `.htaccess` routes (`/about`, `/sectors`, `/services`, `/projects`, `/insights`, `/contact`) fall back to `index.html`.
4. No Node.js process or PM2 service is needed on the hosting server.

## Publishing Studio

Open `/admin` and sign in with the configured owner’s ChatGPT account. Articles support drafts, publication, unpublication, archival, cover uploads and 10 previous revisions. Draft previews and published text support English, Dari and Pashto. `Save draft` does not change the current published version.

The hosted build includes a Cloudflare Worker API and an R2 `BUCKET` binding. Set `ADMIN_EMAIL` through Sites environment settings. Identity comes from Sites authentication headers; every admin operation checks the owner email on the server. The existing site audience is preserved.

`data/insights.json` supplies the initial articles until the first write. Afterwards `cms/articles-v1.json` in the bucket is authoritative. Cover files use random IDs under `media/`; anonymous readers can fetch only covers referenced by published articles. No permanent delete endpoint is exposed.

The JSON export contains article records and revision history, including image links, rather than image binaries. Download original cover files separately if you need an offline media backup.

Development uses a local file-backed bucket under ignored `.sites-runtime/cms`. Local preview authorisation applies only to loopback hostnames with the explicit local-preview flag supplied by the Vite middleware. This adapter is not included in the deployed Worker.

Validation: `npm test`, `npx tsc --noEmit`, and `npm run build`. Deployment output is `dist/server/index.js`, `dist/server/wrangler.json`, and `dist/client`.

### Test username-and-password access

`/admin` now asks for an admin username and password after the private Sites owner sign-in. `ADMIN_USERNAME` and `ADMIN_PASSWORD_HASH` are configured through hosted environment settings; no production credential is stored in this repository. The password hash is salted PBKDF2-SHA-256 (100,000 iterations) for the Worker Web Crypto runtime.

Eight-hour random sessions are stored server-side with only a hashed session token as the key. Cookies are HttpOnly, SameSite=Strict, and Secure on HTTPS. Each request also checks the configured Sites owner identity. Logging out revokes the stored session; changing the password hash invalidates earlier sessions. Login attempts are limited per authenticated owner with conditional writes in persistent storage.

Local preview signs in as `local.admin` with the password in `LOCAL_PREVIEW_PASSWORD`. If that variable is not set, `npm run dev` generates a one-off password and prints it in the terminal. This account is separate from hosted credentials and sessions, is restricted to the development adapter, and only works on localhost.
