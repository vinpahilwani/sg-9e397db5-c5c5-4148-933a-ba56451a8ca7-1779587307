---
title: Dashboard and tool pages refactor
status: todo
priority: high
type: feature
tags: [dashboard, tools]
created_by: agent
created_at: 2026-05-23T08:40:00Z
position: 8
---

## Notes
Refactor dashboard to show free tools (always visible) + licensed tools (based on allowed_tools from licenses query). Update tool pages to check allowed_tools array instead of direct license validation. Add FREE_TOOLS constant.

## Checklist
- [ ] Define FREE_TOOLS constant in types
- [ ] Create license resolution logic (query licenses table → build allowed_tools array)
- [ ] Update dashboard: free tools section + licensed tools section
- [ ] Update /tool-ca to check allowed_tools array
- [ ] Update /tool-hospital to check allowed_tools
- [ ] Update /tool-hotel to check allowed_tools
- [ ] Update /tool-nri to check allowed_tools
- [ ] Create 2-3 free tool pages (accessible to all logged-in users)

## Acceptance
- Dashboard shows free tools to all logged-in users
- Licensed tools only visible if user has active license
- Tool pages check allowed_tools, not direct license_key