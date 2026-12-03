# ORMD Access Control and Finance & Planning Threshold Design

## Login and role model

The first screen is the portal selector for:
- ORMD Administrator / System Owner
- Head Office Units

The target authentication provider is Microsoft Entra ID (formerly Azure Active Directory). The prototype login screen is a design placeholder only; selecting a portal does not authenticate a user or grant access.

Before production SSO can be enabled, Bank IT must provide and configure:
- Entra tenant ID and application (client) registration
- approved redirect and post-logout URLs
- confidential client credentials stored only in the deployment secret manager
- authorized ORMD admin security group
- approved HO unit security groups or a trusted department claim
- user-to-department and maker authorization mapping (two authorized makers per department)

Authorization must be enforced server-side for every page, route handler, API and data query. HO makers may access only their department's template, submissions and clarification responses. They must not access other departments or consolidated dashboards/reports. ORMD admins have bank-wide access. UI-only hiding is not an access control.

## Finance & Planning assessment

Each row requires:
- regulatory parameter
- regulatory limit / regulatory boundary
- approved internal tolerance threshold
- monthly actual value
- explicit direction: HIGHER or LOWER

Assessment rules:
- HIGHER: actual below regulatory limit = REGULATORY BREACH; otherwise actual below internal tolerance = INTERNAL TOLERANCE BREACH; otherwise WITHIN TOLERANCE.
- LOWER: actual above regulatory limit = REGULATORY BREACH; otherwise actual above internal tolerance = INTERNAL TOLERANCE BREACH; otherwise WITHIN TOLERANCE.
- Missing actuals, limits, tolerance or direction = NOT ASSESSABLE.
- A tolerance/regulatory boundary ordering inconsistent with the direction = THRESHOLD CONFIGURATION ERROR.

The Bank must confirm each parameter's direction, regulatory boundary, tolerance threshold, units and inclusive/exclusive boundary treatment before use. The parser does not assume one universal direction or create thresholds.

## Data reset

The new ORMD dashboard starts with zero activity and no sample KRI results. On the KRI workspace's next load, the old `kri-central-demo-v2` browser state is cleared and the starter KRI inventory is reloaded with blank appetite and tolerance thresholds. Do not use old illustrative values as approved thresholds.

## Prototype limitations

The current workflow still uses browser local storage for parts of KRI collection and review. The Excel upload endpoint previews assessment results but does not yet persist the workbook or initiate ORMD workflow. Entra SSO, server-side authorization, centralized persistence, mail delivery and production audit controls require separate implementation and Bank IT configuration. Do not deploy this prototype for live confidential bank data.
