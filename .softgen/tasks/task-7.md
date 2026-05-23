---
title: Auth refactor and public pages
status: done
priority: high
type: feature
tags:
- auth
- public-pages
created_by: agent
created_at: 2026-05-23 08:40:00+00:00
position: 7
---

## Notes
Remove license key field from signup/login. Create public marketing homepage with category cards and navigation. Build category landing pages (/for-ca, /for-hospitals, /for-hotels, /for-nri) that fetch from products table and show Gumroad buy links.

## Checklist
- [x] Update signup form (email + password only, no license key)
- [x] Update login form (email + password only)
- [x] Create homepage (/) with hero, category cards, navigation
- [x] Create /for-ca page with products from database
- [x] Create /for-hospitals page
- [x] Create /for-hotels page
- [x] Create /for-nri page
- [x] Add navigation component for public pages

## Acceptance
- Auth forms have no license key field
- Public pages load without login
- Category pages show products from database with Gumroad links
