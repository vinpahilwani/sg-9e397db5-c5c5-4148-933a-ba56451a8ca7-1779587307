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
- [x] Configure globals.css with warm color palette (terracotta, teal, sand, cream)
- [x] Add Urbanist + Lora fonts to tailwind.config.ts
- [x] Create Supabase client singleton
- [x] Create AuthContext for user session management
- [x] Define TypeScript types for User, License, AllowedTool
- [x] Create useAuth hook for auth operations

## Acceptance
- Design tokens accessible via Tailwind classes (bg-primary, text-secondary)
- Fonts render correctly (Urbanist headings, Lora body)
- Supabase client ready for auth and database queries