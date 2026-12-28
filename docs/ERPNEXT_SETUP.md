# Connecting ComplyNXT to an ERPNext site

Do this once per site, as a System Manager. The site needs the `mxt_compliance` app installed.

## 1. Create an OAuth Client

In the desk: **OAuth Client > New**

| Field | Value |
| --- | --- |
| App Name | ComplyNXT |
| Redirect URIs | `https://<your ComplyNXT host>/auth/callback/`. For more than one, separate them with a **space**, not a new line (Frappe splits on spaces), e.g. `https://main.d3p30xxnix9xl9.amplifyapp.com/auth/callback/ http://localhost:3000/auth/callback/` |
| Default Redirect URI | `https://<your ComplyNXT host>/auth/callback/` |
| Grant Type | Authorization Code |
| Response Type | Code |
| Scopes | `all openid` |
| Skip Authorization | ticked (optional: without it, users see an "Allow" screen once) |

Save, then copy the **Client ID** into `NEXT_PUBLIC_OAUTH_CLIENT_ID`. The client secret is not used:
the browser proves itself with PKCE instead, so never put the secret in ComplyNXT.

## 2. Allow the ComplyNXT host to call the site (CORS)

```bash
bench --site <site> set-config allow_cors "https://<your ComplyNXT host>"
```

For more than one origin, edit `site_config.json` and give a list:
`"allow_cors": ["https://app.example.com", "http://localhost:3000"]`. Don't use `"*"`.

## 3. Give users a DPDP role

Users log in with their normal ERPNext account. They see DPDP data only with one of these roles:

| Role | Can |
| --- | --- |
| DPDP Auditor | View everything |
| DPDP Owner | View, and run a check-up |
| System Manager | View, and run a check-up |

Anyone else can log in, but the site refuses the data and ComplyNXT says which role to ask for.

## 4. Check it

Open ComplyNXT, click **Login with ComplyNXT**, log in on the ERPNext page, and you should land on the
Overview. If you see "The site refused the sign-in", check that the redirect URI matches exactly
(scheme, host, port and path, including the `/` at the end). If the overview says it couldn't load, check `allow_cors`.

## What ComplyNXT calls

| Method | Used for |
| --- | --- |
| `frappe.integrations.oauth2.authorize`, `get_token`, `revoke_token` | Sign-in and sign-out |
| `frappe.auth.get_logged_user`, `frappe.client.get_value` (User) | Name in the top bar |
| `mxt_compliance.api.get_dashboard`, `get_guide` | Overview and guide |
| `mxt_compliance.api.run_audit` (POST), `audit_status` | Run check-up button |
| `frappe.client.get` (DPDP Audit) | Check-up results |
| `frappe.client.get_list` (DPDP Rights Request, DPDP Incident, DPDP Processor, DPDP Outside System, DPDP Purpose, DPDP Consent) | List screens and consent history |

All are read-only except `run_audit`, and all run with the logged-in user's permissions.
