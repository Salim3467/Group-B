# Bank-wide Operational Risk Tolerance Master

## Purpose
This module presents the six operational risk tolerance indicators previously supplied for the KRI Management System. It is kept separate from departmental KRI thresholds for IT, Digital Banking and HR.

## Tolerance register

| Code | Indicator | Green | Amber | Red |
|---|---|---|---|---|
| ORT-01 | System Outage | < 60 minutes | 60–120 minutes inclusive | > 120 minutes |
| ORT-02 | Physical Safety & Security | No net loss | > Rs. 0 up to Rs. 1 million | > Rs. 1 million |
| ORT-03 | Internal Fraud | No event | No Amber band defined | Any event (> 0) |
| ORT-04 | Employment Practices & Workplace Safety | No event | No Amber band defined | Any event (> 0) |
| ORT-05 | Employee Turnover | < 10% | > 10% to 12% | > 12% |
| ORT-06 | External Environment Related | No event | No Amber band defined | Any event (> 0) |

## Scope notes
- **System Outage:** Core Banking, ATM, nBank (Mobile/Internet Banking), Corporate Pay, Nabil Remit, SWIFT, NCHL Connect IPS/RTGS, Business Process Management and API Management System. Includes inability to activate the DR site when production is down.
- **Physical Safety & Security:** assess net financial loss.
- **Internal Fraud:** includes misreporting, employee theft and insider trading.
- **Employment Practices & Workplace Safety:** includes employee-safety violations and discrimination based on caste, colour, sex or creed.
- **Employee Turnover:** permanent-staff resignations during the fiscal year. Confirm the approved denominator and fiscal-year calculation before production use.
- **External Environment Related:** external fraud, forgery, robbery, hacking attempts, and damage to physical assets due to vandalism or terrorism.

## Assessment behaviour
- System Outage: Green < 60; Amber 60–120 inclusive; Red > 120 minutes.
- Physical Safety & Security: Green at zero loss; Amber for positive loss up to and including Rs. 1 million; Red above Rs. 1 million.
- Internal Fraud, Employment Practices & Workplace Safety, and External Environment Related: Green at zero events; Red for any event. No Amber threshold was supplied.
- Employee Turnover: Green below 10%; Amber above 10% through 12%; Red above 12%. Exactly 10% is flagged as **BOUNDARY REVIEW** because the supplied wording leaves that exact value unclassified. Confirm the boundary before production use.

## Prototype limitations
- New route: `/operational-tolerance`.
- Actual values entered on the page are held only in client-side React state for the current browser session.
- No central persistence, authentication, role enforcement, email alerts, ORMD approval workflow, audit trail, or PDF reporting is implemented in this module.
- This is an isolated PR based on `main`; it does not include or depend on PR #17. Navigation integration with the evolving ORMD dashboard should be reviewed when the PRs are revisited.
