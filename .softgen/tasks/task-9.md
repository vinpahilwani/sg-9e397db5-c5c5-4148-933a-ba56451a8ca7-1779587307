---
title: Admin area with product CRUD
status: done
priority: high
type: feature
tags:
- admin
- crud
created_by: agent
created_at: 2026-05-23 08:40:00+00:00
position: 9
---

## Notes
Create /admin page restricted to emails in admin_users table. Provide CRUD interface for products table: list all products, filter by category, add/edit/delete products. Admin access check: query admin_users for current user email.

## Checklist
- [x] Create /admin page with access guard
- [x] Build products list table with filters
- [x] Create "Add product" form
- [x] Create "Edit product" form
- [x] Implement delete/disable (is_active toggle)
- [x] Add admin service functions for CRUD operations

## Acceptance
- /admin only accessible to emails in admin_users table
- Can create, read, update, delete products
- Changes reflected immediately on category landing pages
