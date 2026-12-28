# Hosting ComplyNXT on AWS Amplify

App: `https://complynxt.storenxt.in/` (custom domain), also at `https://main.d3p30xxnix9xl9.amplifyapp.com/`.
Branch `main`, repository Vijay-micronxt/ComplyNXT.

Amplify runs `amplify.yml` on every push to `main`: `npm ci`, `npm run build`, publish `.next`. It hosts
the app with its Next.js support (platform **WEB_COMPUTE**), which AWS requires for Next.js 14 and
later, even when every page is prerendered, as here. Nothing to change in the console; if the console
shows its own build spec, delete it there so the file is used.

Don't switch the app to a static export (`output: "export"`): on WEB_COMPUTE the deploy then fails with
*"Can't find required-server-files.json in build output directory"*.

## 1. Environment variables

Amplify console > the app > **Hosting > Environment variables**:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_ERPNEXT_URL` | The ERPNext site, e.g. `https://erp.example.com` (no `/` at the end) |
| `NEXT_PUBLIC_OAUTH_CLIENT_ID` | Client ID of the OAuth Client on that site (step 2) |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Optional: shows "Email us" on the landing page |

None of these is a secret. Redeploy after changing any of them (**Deployments > Redeploy this version**).
Until the first two are set, the landing page and demo work, and the login page says no site is
connected.

## 2. On the ERPNext site

Follow [ERPNEXT_SETUP.md](ERPNEXT_SETUP.md) with these values:

- OAuth Client > **Redirect URIs**, on one line, separated by a single space (Frappe compares each
  address exactly, including the `/` at the end):

  ```
  https://complynxt.storenxt.in/auth/callback/ https://main.d3p30xxnix9xl9.amplifyapp.com/auth/callback/
  ```

- OAuth Client > **Default Redirect URI**: `https://complynxt.storenxt.in/auth/callback/`
- CORS, in `sites/<site>/site_config.json` (origins only: no path, no `/` at the end):

  ```
  "allow_cors": ["https://complynxt.storenxt.in", "https://main.d3p30xxnix9xl9.amplifyapp.com"]
  ```

ComplyNXT sends the address of the page it is opened on, so every address people use must be in
both lists.
Amplify may add a `www.` version of the custom domain and send visitors there: either list
`https://www.complynxt.storenxt.in` in both places too, or remove the `www` subdomain (or make it
redirect to the address without `www`) under Hosting > Custom domains. *"Mismatching redirect URI"* on login means the address isn't in Redirect URIs exactly.

## 3. Own domain (later)

Amplify console > **Hosting > Custom domains** > Add domain, then follow its DNS steps. Amplify issues
the certificate. When the domain changes, update the OAuth Client redirect URIs and `allow_cors` on
the ERPNext site to the new address (you can keep both addresses during the move: redirect URIs
space-separated, `allow_cors` as a list).

## 4. Check after each deploy

1. The landing page loads, and the readiness check gives a score.
2. **Explore the demo** opens the Overview with sample data.
3. **Login with ComplyNXT** goes to the ERPNext login page, and after logging in you land on the
   Overview with the site's own score.
4. **Log out** returns to the landing page; opening `/app/` afterwards goes to the login page.
