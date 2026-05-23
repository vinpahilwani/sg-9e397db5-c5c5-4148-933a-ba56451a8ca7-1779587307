---
title: Dashboard with tool access control
status: done
priority: high
type: feature
tags: [dashboard, access-control]
created_by: agent
created_at: 2026-05-23T07:57:45Z
position: 3
---

## Notes
Build dashboard page showing tool cards filtered by user's allowed_tools array. Each card links to corresponding tool page. Show upgrade prompt for locked tools.

## Checklist
- [ ] Create dashboard.tsx with protected route wrapper
- [ ] Fetch user's allowed_tools from AuthContext
- [ ] Render tool cards: CA, Hospital, Hotel, NRI, All Tools
- [ ] Only show cards user has access to
- [ ] Add click handler with permission check (show upgrade modal if locked)
- [ ] Display user info: email, license expiry date
- [ ] Add logout button

## Acceptance
- Dashboard shows only tools included in user's license
- Clicking allowed tool navigates to tool page
- Clicking locked tool shows "Access not included. Upgrade via Gumroad"
- License expiry date visible to user