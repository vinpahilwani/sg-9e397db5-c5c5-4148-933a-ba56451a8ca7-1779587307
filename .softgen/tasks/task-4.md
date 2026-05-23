---
title: Tool pages with access gates
status: todo
priority: high
type: feature
tags: [tools, access-control]
created_by: agent
created_at: 2026-05-23T07:57:45Z
position: 4
---

## Notes
Create 4 tool pages (CA, Hospital, Hotel, NRI) with access gate checks. If user lacks permission, show error message and redirect to dashboard after 3 seconds. Tool content area ready for HTML tools insertion later.

## Checklist
- [ ] Create tool-ca.tsx with "ca" permission check
- [ ] Create tool-hospital.tsx with "hospital" permission check
- [ ] Create tool-hotel.tsx with "hotel" permission check
- [ ] Create tool-nri.tsx with "nri" permission check
- [ ] Implement access gate: check allowed_tools, redirect if unauthorized
- [ ] Add tool content placeholder area for future HTML tool insertion
- [ ] Add "Back to Dashboard" navigation

## Acceptance
- Users with correct permission see tool page content
- Users without permission see "Access not included" + auto-redirect
- Tool pages have placeholder ready for HTML tool content