# Demo login setup

This is a temporary demonstration login, not Bank Microsoft Entra ID SSO and not approved for production use.

## Configure deployment

In Vercel, open the Group-B project, then **Settings → Environment Variables**. Add the following variables for the Preview environment (and Production only if explicitly required for a controlled demo):

- `DEMO_AUTH_SECRET`: a newly generated random secret, at least 32 characters.
- `DEMO_ADMIN_USERNAME` and `DEMO_ADMIN_PASSWORD`
- `DEMO_IT_USERNAME` and `DEMO_IT_PASSWORD`
- `DEMO_HR_USERNAME` and `DEMO_HR_PASSWORD`
- `DEMO_DIGI_USERNAME` and `DEMO_DIGI_PASSWORD`

Use the agreed demo usernames: `admin1`, `IT1`, `HR1`, and `Digi1`. The passwords are supplied separately by the ORMD project owner and must be entered directly in Vercel. Do not put passwords or the signing secret in GitHub, source code, screenshots, or this document.

After adding variables, redeploy the Preview deployment so the serverless functions and middleware receive the values.

## Access model

- ORMD Admin: consolidated dashboard, KRI workspace, Finance & Planning, reports and ORMD communications.
- IT: IT department KRI portal only.
- HR: HR department KRI portal only.
- Digital Banking: Digital Banking KRI portal only.

Sessions use an eight-hour, signed, HttpOnly, SameSite=Lax cookie. The middleware verifies the signature and role on protected pages and API routes. Logout clears the session cookie.

## Demo limitations

- This is a demo credential store backed by deployment environment variables; it is not a user directory or Entra ID integration.
- Existing workflow data is still browser-local where the underlying prototype uses localStorage. Separate browsers/devices will not share those records.
- Email collection actions remain demonstration records; no real email is sent.
- Do not use real customer, employee, confidential, or production banking data.
- Replace the demo passwords after the walkthrough and remove the demo credentials when the demo is complete.
