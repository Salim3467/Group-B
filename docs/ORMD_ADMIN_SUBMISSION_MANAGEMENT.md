# ORMD Admin — Submission Management, Email Escalation and Follow-up

## 1. Agreed ownership model

All communications for monthly / quarterly KRI submissions are centrally owned and controlled by **ORMD Admin**.

| Role | Responsibilities | Not responsible for |
|---|---|---|
| Head Office departments | Enter and submit their KRI return by the due date; respond to ORMD clarification or correction requests. | Initiating collection emails, sending reminders, escalating overdue returns, or managing the central follow-up register. |
| Finance & Planning | Upload the regulatory-parameter Excel workbook; respond to ORMD clarification requests. | Initiating collection emails, sending reminders, escalating overdue returns, or managing the central follow-up register. |
| ORMD Admin | Initiate collection requests; monitor receipt; send reminders; escalate overdue returns to designated senior officials; record email / telephone follow-ups; set and monitor follow-up deadlines; seek clarifications; validate submissions; maintain communication history; coordinate risk analysis and reporting. | — |
| ORMD reviewer / management | Review risk analysis, challenge exceptions and provide direction in line with the approved governance arrangement. | Routine submission chasing, unless specifically assigned. |

## 2. End-to-end process

1. **Configure the reporting cycle:** ORMD Admin selects the reporting period, confirms which departments are due, and checks the applicable monthly / quarterly schedule and due dates.
2. **Issue initial request:** ORMD Admin sends the KRI request to the designated departmental contacts. Finance & Planning receives a request to upload the regulatory-parameter workbook when applicable.
3. **Monitor submissions centrally:** the ORMD Admin dashboard shows each department's status, due date, days outstanding and last communication.
4. **Send reminders:** ORMD Admin sends reminders to pending departments according to the approved calendar and records each communication.
5. **Escalate overdue returns:** ORMD Admin escalates overdue submissions to the designated senior officials in accordance with the approved escalation matrix. Escalation is an ORMD Admin action.
6. **Record follow-up:** ORMD Admin records email or telephone follow-up, contact person, date, discussion / response, next action and next follow-up deadline.
7. **Receive and clarify:** departments submit their return and respond to clarification / correction requests. Finance & Planning uploads the Excel workbook and responds to clarification requests.
8. **Validate and review:** ORMD Admin checks completeness, data quality and supporting explanations; incomplete or inconsistent returns are returned to the relevant unit for correction.
9. **Assess and report:** ORMD Admin assesses results against approved risk appetite and tolerance, flags breaches, analyses trends and prepares management reporting, including PDF output.
10. **Close the cycle:** ORMD Admin confirms outstanding follow-ups are closed or carried forward with an accountable owner and due date.

## 3. ORMD Admin dashboard — Submission Management module

The module should provide:

- Reporting period and cycle status.
- Total expected, received, pending, overdue and returned submissions.
- Follow-ups due today / overdue.
- Department-wise submission status, due date, days overdue and last communication date.
- Actions to issue initial requests, send reminders to selected departments and escalate overdue submissions.
- A follow-up register to record email / telephone contact, response summary, next action, responsible ORMD Admin officer and next follow-up date.
- Communication history and status for each department and reporting period.
- Closure / carry-forward status for every follow-up.

## 4. Communication and audit-trail fields

Every request, reminder, escalation or follow-up should record, at minimum:

- Reporting period and department / recipient.
- Communication type: initial request, reminder, escalation, clarification or follow-up.
- Date and time; sender / responsible ORMD Admin officer.
- To / CC recipients and subject or reference.
- Communication channel and brief message / discussion summary.
- Response received, response date and current status.
- Next action, owner and due date.
- Closure date and closure note, where applicable.

The production implementation should retain the communication history as an auditable record. A browser-local demonstration log is not a substitute for a central, access-controlled and tamper-evident audit trail.

## 5. Workflow status definitions

- **Not initiated:** ORMD Admin has not yet issued the request for the reporting cycle.
- **Requested:** initial request has been issued; submission is awaited.
- **Submitted:** department has submitted its return; ORMD validation / review is pending.
- **Returned:** ORMD has requested correction or clarification.
- **Approved:** ORMD review is complete.
- **Overdue:** submission remains outstanding after its approved due date.
- **Follow-up due:** ORMD Admin has a communication or response action due.
- **Escalated:** ORMD Admin has escalated the outstanding submission under the approved escalation matrix.

A submission may be overdue and escalated while still awaiting receipt. Follow-up status should be tracked separately from submission status so that one does not overwrite the other.

## 6. Important implementation boundary

This document records the agreed business requirement. It does not by itself mean that real email delivery, scheduled reminders, senior-official escalation, multi-user follow-up tracking or production audit logging are operational. Those capabilities require the bank-approved email service, central database, authentication, role-based access, scheduler and audit controls. Until these are implemented and tested, any corresponding prototype action must be clearly labelled as a simulation.
