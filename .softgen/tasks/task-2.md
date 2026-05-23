---
title: Login page with license validation
status: todo
priority: high
type: feature
tags: [auth, login, license]
created_by: agent
created_at: 2026-05-23T07:57:45Z
position: 2
---

## Notes
Build login/signup page with optional license key input for first-time users. Validate credentials via Supabase Auth and check license validity in licenses table.

## Checklist
- [ ] Create login.tsx page with email/password fields
- [ ] Add optional license key input (shown for new users)
- [ ] Implement signup logic (create user + validate license)
- [ ] Implement login logic (authenticate + fetch allowed_tools from licenses table)
- [ ] Show error messages for invalid credentials or expired licenses
- [ ] Redirect to dashboard on successful login with valid license

## Acceptance
- New users can sign up with license key and access tools immediately
- Returning users can log in with email/password without re-entering key
- Expired licenses show "Your license has expired; renew via Gumroad"