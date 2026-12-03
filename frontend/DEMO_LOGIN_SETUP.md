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

## Access model

- ORMD Admin: consolidated dashboard, KRI workspace, Finance & Planning, reports and ORMD communications.
- IT: IT department KRI portal only.
- HR: HR department KRI portal only.
- Digital Banking: Digital Banking KRI portal only.
- Finance & Planning: regulatory parameter Excel upload and assessment page only; the upload inspection API is restricted to this role and ORMD Admin.

Sessions use an eight-hour, signed, HttpOnly, SameSite=Lax cookie. The middleware verifies the signature and role on protected pages and API routes. Logout clears the session cookie.

## Demo limitations

- This is a demo credential store backed by deployment environment variables; it is not a user directory or Entra ID integration.
- Existing workflow data is still browser-local where the underlying prototype uses localStorage. Separate browsers/devices will not share those records.
- Finance & Planning workbook inspection currently previews and assesses the workbook in the browser response; it does not persist submissions centrally or automatically feed the ORMD dashboard.
- Email collection actions remain demonstration records; no real email is sent.
- Do not use real customer, employee, confidential, or production banking data.
- Replace the demo passwords after the walkthrough and remove the demo credentials when the demo is complete.
