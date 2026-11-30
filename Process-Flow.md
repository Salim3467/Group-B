# KRI Collection Process Note

## 1. Collection schedule

As per the bank's process note, KRI information from the relevant departments is to be requested on the first day of each Nepali month at 10:00 AM.

- **Information Technology (IT):** Monthly submission using the designed template.
- **Digital Banking (DG):** Monthly submission using the designed template.
- **Human Resources (HR):** Quarterly submission. The request is to be issued on the first day of the quarter-end month at 10:00 AM.
- **Submission deadline:** Within 13 working days, subject to the applicable reporting cycle and approved Nepali working-day calendar.

The source process note provides for a follow-up email after 3 working days where information has not been received. For HR, reminders are to be sent every 3 days. The approved calendar and escalation matrix should govern operational scheduling.

## 2. Ownership of requests, reminders and follow-up

**ORMD Admin is solely responsible for centrally managing all collection communications**, including initial requests, reminders, overdue escalation and follow-up.

Head Office departments are responsible for submitting their KRI information and responding to ORMD clarification / correction requests. Finance & Planning is responsible for uploading the regulatory-parameter Excel workbook and responding to ORMD clarification requests. Neither departments nor Finance & Planning are responsible for sending reminders or escalating other units.

ORMD Admin responsibilities include:
- Issue initial KRI requests to the relevant departments and Finance & Planning, as applicable.
- Monitor submission status, due dates and pending returns centrally.
- Send reminders to pending units in accordance with the approved schedule.
- Escalate overdue submissions to designated senior officials under the approved escalation matrix.
- Record email and telephone follow-ups, responses, next actions and follow-up deadlines.
- Maintain communication history and close or carry forward follow-up actions.
- Validate received data, seek clarification and coordinate risk assessment and reporting.

## 3. End-to-end application workflow

1. ORMD Admin configures the reporting period and issues initial requests.
2. HO departments submit KRI data through their designated submission facility.
3. Finance & Planning uploads the regulatory-parameter workbook in Excel format; the application should validate and preview the imported data before acceptance.
4. ORMD Admin monitors pending and overdue submissions through a central Submission Management dashboard.
5. ORMD Admin sends reminders, escalations and follow-up communications, recording each action and response.
6. ORMD Admin validates submissions and returns incomplete or inconsistent information for correction.
7. The system compares actual values with approved risk appetite and tolerance thresholds and flags Green / Amber / Red positions and breaches.
8. ORMD Admin analyses exceptions and trends and generates the consolidated management report, including PDF output.

## 4. ORMD Admin Submission Management module

The dashboard should show expected, received, pending, overdue and returned submissions, together with follow-ups due. It should support initial requests, reminders to selected departments, overdue escalation, recording email / telephone follow-ups, setting follow-up deadlines, viewing communication history and closing or carrying forward actions.

Each communication record should capture the reporting period, department, recipient, communication type, date/time, sender, channel, subject/reference, response status, next action, responsible officer and due/closure dates.

Follow-up status should be tracked separately from submission status. A submission may remain overdue or escalated while ORMD Admin continues follow-up.

## 5. Related templates and requirements

- [IT.csv](IT.csv)
- [Digi.csv](Digi.csv)
- [HR.csv](HR.csv)
- [ORMD Admin Submission Management specification](docs/ORMD_ADMIN_SUBMISSION_MANAGEMENT.md)

## 6. Prototype and production boundary

This process note records the agreed business ownership and workflow. The current prototype may simulate request, reminder and escalation actions in its activity log; that does not mean an email has been sent. Real email delivery, scheduled reminders, senior-official escalation, shared follow-up tracking and production audit logging require implementation and testing with bank-approved services and controls.
