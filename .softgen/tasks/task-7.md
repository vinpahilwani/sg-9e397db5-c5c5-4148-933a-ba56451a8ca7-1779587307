---
title: Auth refactor and public pages
status: todo
priority: high
type: feature
tags: [auth, public-pages]
created_by: agent
created_at: 2026-05-23T08:40:00Z
position: 7
---

## Notes
Remove license key field from signup/login. Create public marketing homepage with category cards and navigation. Build category landing pages (/for-ca, /for-hospitals, /for-hotels, /for-nri) that fetch from products table and show Gumroad buy links.

## Checklist
- [ ] Update signup form (email + password only, no license key)
- [ ] Update login form (email + password only)
- [ ] Create homepage (/) with hero, category cards, navigation
- [ ] Create /for-ca page with products from database
- [ ] Create /for-hospitals page
- [ ] Create /for-hotels page
- [ ] Create /for-nri page
- [ ] Add navigation component for public pages

## Acceptance
- Auth forms have no license key field
- Public pages load without login
- Category pages show products from database with Gumroad links