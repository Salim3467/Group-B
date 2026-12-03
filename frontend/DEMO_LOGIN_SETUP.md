# Demo login setup

This is a temporary demonstration login, not Bank Microsoft Entra ID SSO and not approved for production use.

## Ready-to-use demo accounts

The hosted demo now includes fallback accounts, so login works without configuring authentication environment variables in Vercel.

| Login category | Username | Password |
|---|---|---|
| ORMD Admin | `admin1` | `123` |
| HO Unit — IT | `IT1` | `123` |
| HO Unit — HR | `HR1` | `123` |
| HO Unit — Digital Banking | `Digi1` | `123` |
| HO Unit — Finance & Planning | `FnP1` | `123` |

Choose **HO Units** and the relevant department for the four HO accounts. Choose **ORMD Admin** for the admin account.

Optional `DEMO_*` environment variables can override the fallback account values and signing secret. The fallback credentials and signing key are intentionally public and demo-only. Do not use this configuration for a live banking deployment, confidential information, or real customer/employee data. Before any real deployment, replace this demo authentication with an approved identity provider and secure secret management.

## Shared departmental submission storage

To make data entered by department users visible to ORMD Admin across different browsers and devices, configure a shared Upstash Redis database:

1. Create a Redis database in Upstash for the demo.
2. Copy its REST URL and REST token.
3. In Vercel Settings → Environment Variables, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Add both values to the Production environment (and Preview if you test Preview deployments), then redeploy.

Departmental submissions are appended to a shared Redis list. The API scopes department users to their own submissions; ORMD Admin can view all submissions. The department portal accepts entered KRI rows and .xlsx / .csv uploads (3 MB maximum for this demo). Finance & Planning assessment summaries and parameter rows are also saved centrally. Without these two Upstash variables, the shared submission API returns a configuration error and data cannot be saved centrally.

## Access model

- ORMD Admin: consolidated dashboard, KRI workspace, Finance & Planning, reports and ORMD communications.
- IT: IT department KRI portal only.
- HR: HR department KRI portal only.
- Digital Banking: Digital Banking KRI portal only.
- Finance & Planning: regulatory parameter Excel upload and assessment page only; the upload inspection API is restricted to this role and ORMD Admin.

Sessions use an eight-hour, signed, HttpOnly, SameSite=Lax cookie. The middleware verifies the signature and role on protected pages and API routes. Logout clears the session cookie.

## Demo limitations

- This is a demo credential store, not a user directory or Entra ID integration.
- The new department submissions are stored centrally in Upstash Redis. Other older prototype modules may still use browser-local storage and are not automatically synchronized by this change.
- Finance & Planning assessment summaries are persisted centrally after validation and are visible in the ORMD Admin submissions list.
- Email collection actions remain demonstration records; no real email is sent.
- Do not use real customer, employee, confidential, or production banking data.
- Replace the demo login with approved authentication before any live use.
