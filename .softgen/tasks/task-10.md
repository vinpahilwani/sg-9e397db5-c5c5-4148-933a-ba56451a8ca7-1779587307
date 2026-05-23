---
title: Manual license management in admin area
status: in_progress
priority: urgent
type: feature
tags: [admin, licenses]
created_by: agent
created_at: 2026-05-23T08:42:15Z
position: 10
---

## Notes
Add license CRUD to /admin area for manual activation after UPI/WhatsApp payment confirmation.

Admin can:
- View all licenses (table with filters by email, status)
- Create new license (form: email, tools multi-select, valid_till date picker, status dropdown)
- Edit existing license (change tools, extend valid_till, revoke status)
- Auto-generate license_key if blank (PGRT-<TOOLS>-<YEAR>-<RANDOM>)

## Checklist
- [ ] Create adminLicenseService with CRUD functions (list, create, update, delete licenses)
- [ ] Add Licenses tab to /admin page
- [ ] Create LicenseTable component with filters (email, status)
- [ ] Create LicenseForm component for create/edit (email, tools checkboxes, valid_till date picker, status select)
- [ ] Auto-generate license_key on save if blank
- [ ] Test: admin creates license → user logs in → sees tools in dashboard

## Acceptance
- Admin can create license for user@email.com with tools=ca,hospital
- After login, user@email.com sees CA and Hospital tools in dashboard
- Admin can edit license to add/remove tools or revoke status
- Revoked/expired licenses don't appear in allowed_tools