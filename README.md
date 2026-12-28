# ComplyNXT

The web front end for the **DPDP Compliance** Frappe app (`mxt_compliance`). It runs outside the ERPNext
desk and shows owners and auditors where their site stands under India's Digital Personal Data
Protection Act, 2023:

- **Landing page** (`/`): what the Act asks, a two-minute readiness check, features, industries, how it
  works, FAQ.
- **Login with ComplyNXT** (`/login`): signs in through the customer's own ERPNext site with OAuth 2
  (authorization code with PKCE). No password or client secret ever touches this app.
- **App** (`/app`): overview with score and trend, check-up results, requests from people, breaches,
  consent, outside services and systems, setup guide. Links open the matching record in ERPNext.
- **Demo**: "Explore the demo" fills every screen with made-up data for a sample travel agency, so it
  works without a site.

ComplyNXT is a self-check and record-keeping tool. It does not certify compliance and is not legal
advice; the pages say so.

## How it works

```
Browser ──(OAuth 2 + PKCE)──▶ ERPNext site: frappe.integrations.oauth2.*
   │
   └──(Bearer token, CORS)──▶ mxt_compliance.api.get_dashboard, get_guide, run_audit, audit_status
                              frappe.client.get_list / get  (DPDP doctypes)
```

- Every page is static. All data is fetched in the browser from the customer's site, as the logged-in
  user, so the site's own permissions apply: only System Manager, DPDP Owner and DPDP Auditor see DPDP
  data. Nothing is stored on the host.
- The token is kept in `sessionStorage` (this tab only), refreshed when it expires and revoked on log out.

## Run it

```bash
npm install
cp .env.example .env.local   # set the site URL and OAuth client ID
npm run dev                  # http://localhost:3000 (callback: http://localhost:3000/auth/callback/)
```

Without `.env.local` the landing page and demo still work; the login page says the site isn't set up.

Checks before committing:

```bash
npm run lint && npx tsc --noEmit && npm run build
```

## Set up the ERPNext side

See [docs/ERPNEXT_SETUP.md](docs/ERPNEXT_SETUP.md): an OAuth Client, `allow_cors`, and the DPDP roles.

## Host it

`npm run build` writes a static site to `out/` (`output: "export"` in `next.config.ts`), so any static
host serves it. It runs on AWS Amplify: `amplify.yml` is the build, `customHttp.yml` the security
headers. Steps in [docs/HOSTING.md](docs/HOSTING.md).

The `NEXT_PUBLIC_*` variables are read at build time, so redeploy after changing them. One build
serves one ERPNext site.

## To do

- "Open in ERPNext" link in the top bar, to the site's DPDP Dashboard (`/app/dpdp-dashboard`). Hidden for
  now; the slot is marked with a TODO in `src/components/app/Shell.tsx`.

## Project layout

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Landing page (sections in `src/components/landing/`) |
| `src/app/login`, `src/app/auth/callback` | Login page and OAuth return |
| `src/app/app/*` | Signed-in screens |
| `src/lib/auth.ts` | PKCE sign-in, token refresh, sign-out |
| `src/lib/api.ts` | Calls to the site (or to demo data) |
| `src/lib/demo.ts`, `demo-data.json` | Made-up data for the demo |
| `src/app/globals.css` | Theme: colours, cards, buttons |

This project uses Next.js 16. Read `AGENTS.md` before changing framework code: some APIs differ from
older versions.
