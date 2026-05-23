---
title: Update category pages for UPI/QR payment flow
status: done
priority: high
type: feature
tags: [payment, category-pages]
created_by: agent
created_at: 2026-05-23T08:54:04Z
position: 11
---

## Notes
Replace Gumroad buttons with QR code + WhatsApp instructions on category landing pages.

Each product card shows:
- Title, description, price_label
- Static QR code placeholder (admin can replace image later)
- Payment instructions: "Step 1: Scan QR and pay. Step 2: Send screenshot + email to WhatsApp"
- WhatsApp button linking to wa.me/<NUMBER> with pre-filled message

## Checklist
- [ ] Create PaymentInstructions component with QR placeholder + steps
- [ ] Update category pages (/for-ca, /for-hospitals, /for-hotels, /for-nri) to use PaymentInstructions
- [ ] Remove gumroad_url references from UI (keep DB field for backward compat)
- [ ] Add configurable WhatsApp number (env var or hardcoded placeholder)
- [ ] Create placeholder QR code image in public/

## Acceptance
- Category pages show QR code + WhatsApp instructions instead of Gumroad buttons
- WhatsApp button opens chat with pre-filled purchase message
- No Gumroad references in user-visible UI