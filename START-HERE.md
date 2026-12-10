# Zarvan Consultancy Services: revised website

Source version: c14b1fcfd61af9cd5080f8a50474bfe9d4978fae
Export date: 8 December 2026

This is the revised version of the approximately 24 MB zarvan-project-intelligence project you supplied, including the latest mobile service-title fix and SVG pumpjack. It is the existing React/Vite + TanStack Router project, with a Cloudflare Worker backend. It is not a Next.js project.

## Included
- src/: complete editable frontend, routes, admin screens and tests.
- public/: logos, original photos, optimised WebP variants and fonts.
- data/: source content and initial article data.
- worker/: publishing API, authentication and SEO handlers.
- scripts/: build, local CMS and supporting scripts.
- dist/client/: the current compiled frontend.
- dist/server/: the current compiled Worker and its deployment configuration.
- package.json, package-lock.json and configuration files.
- review/: review notes and integration instructions. Older nested code ZIPs and the untested Next.js adapter are omitted to avoid duplicate/outdated copies.

## Open and run locally
Install a current Node.js version compatible with package.json (Node 22 or newer recommended for this Vite build), then run in this folder:

    npm ci
    npm run dev

This is a web application: opening index.html directly from the ZIP is not a supported preview.

## Check or rebuild

    npm test
    npx tsc --noEmit
    npm run build

The build outputs dist/client and dist/server. The previous README's output/ and static-Apache-only directions predate the Worker backend; use the dist paths and Worker configuration for the current full application. An Apache-only upload will not provide the admin API.

## Hosting and admin
The current backend expects a Cloudflare Worker environment with an R2 BUCKET binding. The Sites hosting manifest is included. Hosting elsewhere requires configuring the Worker/assets/R2 bindings and replacing platform identity handling as appropriate; this export does not configure a new hosting account.

ADMIN_EMAIL, ADMIN_USERNAME and ADMIN_PASSWORD_HASH are hosting settings, not bundled passwords. Keep real credentials out of source control. The local-preview fixture described in README.md works only with the development adapter; it is not the hosted login.

## Content and service limits carried forward
- The contact form is disabled because enquiry delivery has not been configured.
- Pashto and Dari await approved translations; English remains active.
- Client logos, team/founder details, verified contact details and project records still require real content. Placeholders and illustrative records are labelled.
- The current published site is private. Sitemap and metadata do not change its access settings.

## What is separate from the website files
Hosting secrets, active sessions, and live R2 article records/uploads are stored on the hosting service and are not in this ZIP. data/insights.json supplies initial/source articles; it is not a fresh export of the live publishing database. Export live articles and media separately for a full operational backup.

node_modules and temporary caches are deliberately omitted. The original archive included platform-specific Windows binaries; npm ci installs the correct dependencies for the machine on which you run the project.
