# Hosting ComplyNXT on AWS Amplify

App: `https://main.d3p30xxnix9xl9.amplifyapp.com/` (branch `main`, repository Vijay-micronxt/ComplyNXT).

ComplyNXT builds to static files (`out/`). Amplify runs `amplify.yml` on every push to `main` and
serves the result; there is no server to run or patch.

## 1. Build settings

Amplify reads `amplify.yml` from the repository: `npm ci`, `npm run build`, publish `out/`. Nothing to
change in the console. If the console shows its own build spec, delete it there so the file is used.

If a deploy fails with *"Can't find required-server-files.json"*, Amplify has set the app up as a
server-side Next.js app. Change it to a static app, then redeploy:

```bash
aws amplify update-app --app-id d3p30xxnix9xl9 --platform WEB
```

## 2. Environment variables

Amplify console > the app > **Hosting > Environment variables**:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_ERPNEXT_URL` | The ERPNext site, e.g. `https://erp.example.com` (no `/` at the end) |
| `NEXT_PUBLIC_OAUTH_CLIENT_ID` | Client ID of the OAuth Client on that site (step 3) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional: shows "Email us" on the landing page |

None of these is a secret. Redeploy after changing any of them (**Deployments > Redeploy this version**).
Until the first two are set, the landing page and demo work, and the login page says no site is
connected.

## 3. On the ERPNext site

Follow [ERPNEXT_SETUP.md](ERPNEXT_SETUP.md) with these values:

- OAuth Client > Redirect URIs and Default Redirect URI:
  `https://main.d3p30xxnix9xl9.amplifyapp.com/auth/callback/` (the `/` at the end matters)
- CORS:

  ```bash
  bench --site <site> set-config allow_cors "https://main.d3p30xxnix9xl9.amplifyapp.com"
  ```

  (origin only: no path, no `/` at the end)

## 4. Own domain (later)

Amplify console > **Hosting > Custom domains** > Add domain, then follow its DNS steps. Amplify issues
the certificate. When the domain changes, update the OAuth Client redirect URIs and `allow_cors` on
the ERPNext site to the new address (you can keep both addresses during the move: redirect URIs
space-separated, `allow_cors` as a list).

## 5. Check after each deploy

1. The landing page loads, and the readiness check gives a score.
2. **Explore the demo** opens the Overview with sample data.
3. **Login with ComplyNXT** goes to the ERPNext login page, and after logging in you land on the
   Overview with the site's own score.
4. **Log out** returns to the landing page; opening `/app/` afterwards goes to the login page.
