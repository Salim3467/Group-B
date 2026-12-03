# Demo login setup

This is a temporary demonstration login, not Bank Microsoft Entra ID SSO and not approved for production use.

## Configure deployment

In Vercel, open the Group-B project, then **Settings → Environment Variables**. Add the following variables for the Preview environment:

- `DEMO_AUTH_SECRET`: a newly generated random secret, at least 32 characters.
- `DEMO_ADMIN_USERNAME=admin1` and `DEMO_ADMIN_PASSWORD=123`
- `DEMO_IT_USERNAME=IT1` and `DEMO_IT_PASSWORD=123`
- `DEMO_HR_USERNAME=HR1` and `DEMO_HR_PASSWORD=123`
- `DEMO_DIGI_USERNAME=Digi1` and `DEMO_DIGI_PASSWORD=123`
- `DEMO_FNP_USERNAME=FnP1` and `DEMO_FNP_PASSWORD=123`

These are weak, demo-only credentials. Do not use them for production, real confidential information or any banking system. Keep the signing secret and passwords in Vercel environment variables, never in GitHub source files.

After adding variables, redeploy the Preview deployment so the serverless functions and middleware receive the values.

## Shared departmental submission storage

To make data entered by department users visible to ORMD Admin across different browsers and devices, configure a shared Upstash Redis database:

1. Create a Redis database in Upstash for the demo.
2. Copy its REST URL and REST token.
3. In Vercel Settings → Environment Variables, add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.
4. Add both values to the Preview environment and redeploy the Preview deployment.

Departmental submissions are appended to a shared Redis list. The API scopes department users to their own submissions; ORMD Admin can view all submissions. The department portal accepts entered KRI rows and .xlsx / .csv uploads (3 MB maximum for this demo). Finance & Planning assessment summaries and parameter rows are also saved centrally. Without these two Upstash variables, the shared submission API returns a configuration error and data cannot be saved centrally.

## Access model

- ORMD Admin: consolidated dashboard, KRI workspace, Finance & Planning, reports and ORMD communications.
- IT: IT department KRI portal only.
- HR: HR department KRI portal only.
- Digital Banking: Digital Banking KRI portal only.
- Finance & Planning: regulatory parameter Excel upload and assessment page only; the upload inspection API is restricted to this role and ORMD Admin.

Sessions use an eight-hour, signed, HttpOnly, SameSite=Lax cookie. The middleware verifies the signature and role on protected pages and API routes. Logout clears the session cookie.

## Demo limitations

- This is a demo credential store backed by deployment environment variables; it is not a user directory or Entra ID integration.
- The new department submissions are stored centrally in Upstash Redis. Other older prototype modules may still use browser-local storage and are not automatically synchronized by this change.
- Finance & Planning assessment summaries are persisted centrally after validation and are visible in the ORMD Admin submissions list.
- Email collection actions remain demonstration records; no real email is sent.
- Do not use real customer, employee, confidential, or production banking data.
- Replace the demo passwords after the walkthrough and remove the demo credentials when the demo is complete.
