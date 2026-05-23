---
title: Instructions page and integration docs
status: todo
priority: medium
type: feature
tags: [docs, integration]
created_by: agent
created_at: 2026-05-23T07:57:45Z
position: 5
---

## Notes
Create instructions page for users and write comprehensive integration documentation for Gumroad → Google Sheet → Supabase sync automation.

## Checklist
- [ ] Create instructions.tsx with user onboarding guide
- [ ] Explain: purchase on Gumroad → receive license key → create account → access tools
- [ ] Add section on how to upgrade/renew licenses
- [ ] Create INTEGRATION.md with Supabase schema (licenses table SQL)
- [ ] Document Google Sheet columns: email, license_key, tools, valid_till, status
- [ ] Provide step-by-step for Gumroad webhook → Zapier/Make → Google Sheet → Supabase sync
- [ ] Document API endpoint requirements for sync automation

## Acceptance
- Users understand full workflow from purchase to tool access
- INTEGRATION.md has complete setup instructions for automation
- Database schema documented with SQL commands