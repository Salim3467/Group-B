# ORMD email collection workflow — implementation notes

## Business ownership
- The sender must be the authenticated ORMD personnel member initiating the action. Do not use the legacy `email from` value present in the departmental CSV templates as the sender.
- ORMD Admin owns initial KRI requests, reminders, overdue escalation and follow-up.
- Departmental To / CC routing is sourced from the original templates and is configurable by authorised ORMD Admin users.
- IT and Digital Banking: monthly. HR: quarterly.

## Verified routing master

| Department | Frequency | To | CC |
|---|---|---|---|
| IT | Monthly | ankit.shrestha@nabilbank.com; milan.dahal@nabilbank.com | sushil.bhattarai@nabilbank.com; nabin.lohani@nabilbank.com |
| Digital Banking | Monthly | swikar.shrestha@nabilbank.com; rubin.shrestha@nabilbank.com | rajiv.shrestha@nabilbank.com; dinesh.chand@nabilbank.com; nabin.lohani@nabilbank.com |
| HR | Quarterly | prekshya.rawal@nabilbank.com | sushil.sapkota@nabilbank.com; nabin.lohani@nabilbank.com |

Source: repository copies of IT.csv, Digi.csv and HR.csv. The HR CC address is verified as `sushil.sapkota@nabilbank.com`.

## Workflow
1. ORMD Admin selects the reporting period and departments due.
2. The system resolves To / CC from the routing master and uses the signed-in ORMD officer as From.
3. ORMD Admin issues initial requests.
4. The dashboard tracks requested, submitted, pending, overdue, returned and approved states.
5. ORMD Admin manually initiates reminders and overdue escalations according to the approved calendar / escalation matrix.
6. ORMD Admin records email or telephone follow-up, response, next action, owner and due date.
7. Each communication stores sender identity, recipients, subject/reference, timestamp, delivery result, reporting period and related department.
8. Responses and submission status are reconciled against the reporting cycle.

## Reminder and deadline rules
- The process note specifies a 13-working-day submission period.
- The source process note specifies a follow-up after 3 working days where information has not been received; HR reminders are every 3 days.
- Do not hard-code a public-holiday calendar or escalation recipient list until ORMD confirms the applicable Nepali working-day calendar and escalation matrix.
- Keep follow-up status separate from submission status: a submission can remain overdue while follow-up is active.

## Microsoft 365 integration design
Production email delivery is not enabled by this prototype PR. The recommended integration is Microsoft Entra ID sign-in with Microsoft Graph delegated `Mail.Send`, using the authenticated ORMD user's identity (for example, `/me/sendMail`). This avoids a hard-coded generic sender and preserves the actual ORMD officer as From.

Before enabling dispatch:
- Bank IT / Information Security must approve the Entra app registration, delegated scopes, consent, conditional access and token handling.
- Server-side authorization must verify the user's ORMD Admin role for communication actions.
- Send operations must be server-side; never expose client secrets or persist access tokens in browser storage.
- Persist dispatch request, Graph response / message identifier where available, delivery status, errors, retries and audit events in a central database.
- Apply rate limits, recipient validation, idempotency and duplicate-send protection.
- Confirm whether Graph delivery / message trace can provide the required delivered / failed status; do not label a successful API acceptance as confirmed delivery.

## Current PR scope and limitations
This PR adds the ORMD communications workspace, a routing master and an implementation specification. The buttons record demo actions in browser memory only. They do not send email, create a durable audit trail, schedule reminders or enforce production authorization. The real Microsoft 365 integration is a subsequent implementation step after bank authentication and security decisions are available.
