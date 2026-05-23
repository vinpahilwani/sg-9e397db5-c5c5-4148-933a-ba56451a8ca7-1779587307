---
title: Database schema restructure
status: done
priority: urgent
type: feature
tags:
- database
- schema
created_by: agent
created_at: 2026-05-23 08:40:00+00:00
position: 6
---

## Notes
Update database schema to support public product listings and admin access control. The `licenses` table is synced externally from Google Sheets (read-only in this app). Add `products` table for category landing pages and `admin_users` for admin area access control.

## Checklist
- [x] Update `licenses` table schema (ensure correct columns: id, email, license_key, tools, valid_till, status, created_at)
- [x] Create `products` table (id, category, title, slug, description, tools, gumroad_url, price_label, is_active, display_order, created_at)
- [x] Create `admin_users` table (email as primary key, created_at)
- [x] Add RLS policies for public read on products, admin write access
- [x] Create database types

## Acceptance
- SQL schema ready for Supabase execution
- Tables support all required features (marketing pages, admin CRUD, license resolution)
