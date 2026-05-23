---
title: Design system and authentication foundation
status: in_progress
priority: urgent
type: feature
tags: [design-system, auth, supabase]
created_by: agent
created_at: 2026-05-23T07:57:45Z
position: 1
---

## Notes
Set up design system (colors, fonts, tokens) and Supabase integration for auth and database. Establish foundational project structure with context providers and type definitions.

## Checklist
- [ ] Configure globals.css with warm color palette (terracotta, teal, sand, cream)
- [ ] Add Urbanist + Lora fonts to tailwind.config.ts
- [ ] Create Supabase client singleton
- [ ] Create AuthContext for user session management
- [ ] Define TypeScript types for User, License, AllowedTool
- [ ] Create useAuth hook for auth operations

## Acceptance
- Design tokens accessible via Tailwind classes (bg-primary, text-secondary)
- Fonts render correctly (Urbanist headings, Lora body)
- Supabase client ready for auth and database queries