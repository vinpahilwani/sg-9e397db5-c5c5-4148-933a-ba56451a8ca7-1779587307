# PGRT Tools Portal - Integration Setup Guide

Complete guide to connect Gumroad → Google Sheet → Supabase for automated license management.

---

## Architecture Overview

```
Gumroad Sale → Webhook → Zapier/Make → Google Sheet → Manual Sync → Supabase
```

**Why this flow:**
- Gumroad handles payments
- Google Sheet acts as master license registry (human-readable backup)
- Supabase serves as app database (fast queries, RLS security)
- Manual sync allows review before activating licenses

---

## Part 1: Gumroad Webhook Setup

### 1.1 Create Gumroad Webhook

1. Log in to your Gumroad account
2. Go to **Settings** → **Advanced** → **Ping**
3. Create a new webhook with these settings:
   - **URL**: Your Zapier/Make webhook URL (get from next step)
   - **Events**: Check `sale` (triggers on new purchase)
   - **Test Mode**: Disabled (unless testing)

### 1.2 Webhook Payload

Gumroad sends this data on each sale:
```json
{
  "email": "customer@example.com",
  "product_name": "PGRT CA Tools - 1 Year",
  "price": "5000",
  "sale_timestamp": "2026-05-23T10:00:00Z",
  "order_number": "GUM-12345"
}
```

---

## Part 2: Google Sheet Setup

### 2.1 Create Master License Sheet

1. Create new Google Sheet named: `PGRT_Licenses`
2. Add these column headers (row 1):
   - `email` - Customer email
   - `license_key` - Auto-generated unique key
   - `tools` - Comma-separated tool codes (e.g., "ca,hospital")
   - `valid_till` - Expiry date (YYYY-MM-DD format)
   - `status` - "active", "expired", or "revoked"
   - `price_paid` - Amount paid
   - `purchase_date` - Date of purchase
   - `gumroad_order` - Gumroad order number

### 2.2 License Key Generator Formula

In cell B2 (license_key column), use this formula:
```
=IF(A2="","","LIC-"&UPPER(LEFT(A2,3))&"-"&TEXT(ROW(),"0000")&"-"&RANDBETWEEN(1000,9999))
```

**Explanation:**
- `LIC-` prefix
- First 3 letters of email (uppercase)
- Row number padded to 4 digits
- Random 4-digit suffix
- Example: `LIC-VIN-0002-7483`

### 2.3 Valid Till Formula

In cell D2 (valid_till column):
```
=IF(G2="","",TEXT(G2+365,"YYYY-MM-DD"))
```

This adds 365 days to purchase_date.

---

## Part 3: Automation Setup (Zapier or Make)

### Option A: Zapier

#### Step 1: Create New Zap
1. **Trigger**: Webhooks by Zapier
   - Event: Catch Hook
   - Copy webhook URL → paste in Gumroad webhook settings
   - Test by making a test purchase

#### Step 2: Add Google Sheets Action
1. **Action**: Google Sheets - Create Spreadsheet Row
2. **Spreadsheet**: Select `PGRT_Licenses`
3. **Worksheet**: Sheet1
4. **Map Fields**:
   - `email` → Gumroad email
   - `tools` → Map product name to tool codes:
     - "PGRT CA Tools" → "ca"
     - "PGRT Hospital Tools" → "hospital"
     - "PGRT Hotel Tools" → "hotel"
     - "PGRT NRI Tools" → "nri"
     - "PGRT All Tools Bundle" → "ca,hospital,hotel,nri"
   - `status` → "active"
   - `price_paid` → Gumroad price
   - `purchase_date` → Gumroad sale_timestamp
   - `gumroad_order` → Gumroad order_number
   - `license_key` → Leave empty (Sheet formula generates)
   - `valid_till` → Leave empty (Sheet formula calculates)

#### Step 3: Test Zap
1. Make test purchase on Gumroad
2. Verify new row appears in Google Sheet
3. Check that license_key and valid_till auto-populate

### Option B: Make (Integromat)

#### Scenario Structure:
1. **Webhook Module** - Receive Gumroad data
2. **Router** - Split by product name
3. **Google Sheets Module** - Add row with correct tool codes
4. **Error Handler** - Log failed sales for manual review

---

## Part 4: Manual License Activation in PGRT Admin

### 4.1 Daily Workflow

1. Check Google Sheet for new purchases
2. Log in to PGRT Admin area: `https://your-domain.com/admin`
3. Go to **Licenses** tab
4. Click **"Add License"**
5. Enter:
   - Email (from Sheet)
   - License Key (from Sheet)
   - Tools (from Sheet)
   - Valid Till (from Sheet)
   - Status: "active"
6. Click **"Create License"**

### 4.2 User Gets Access

Once license is created in admin:
1. User logs in at `https://your-domain.com/login`
2. Dashboard automatically shows their subscribed tools
3. Tools remain accessible until `valid_till` date

---

## Part 5: Product-to-Tool Mapping

Configure these mappings in your automation:

| Gumroad Product Name | Tool Codes | Price |
|---------------------|------------|-------|
| PGRT CA Tools - 1 Year | `ca` | ₹5,000 |
| PGRT Hospital Tools - 1 Year | `hospital` | ₹8,000 |
| PGRT Hotel Tools - 1 Year | `hotel` | ₹8,000 |
| PGRT NRI Tools - 1 Year | `nri` | ₹6,000 |
| PGRT All Tools Bundle - 1 Year | `ca,hospital,hotel,nri` | ₹15,000 |

**Important:** Tool codes must match exactly what's in the `tools` table in Supabase.

---

## Part 6: Gumroad Product Setup

### 6.1 Create Products

For each product offering:

1. **Product Name**: Use exact names from mapping table above
2. **Price**: Set in INR
3. **Delivery Method**: 
   - Select "Link"
   - Add: `https://your-domain.com/login`
4. **Product Description**:
   ```
   Thank you for purchasing PGRT Tools!
   
   Access Instructions:
   1. Visit: https://your-domain.com/login
   2. Create account (if first time) using this email
   3. Your license will be activated within 24 hours
   4. Check your email for confirmation
   
   Support: WhatsApp [YOUR NUMBER]
   ```
5. **Custom Thank You Note**:
   ```
   License Activation:
   We'll activate your license within 24 hours.
   You'll receive a confirmation email once active.
   
   Need immediate help? WhatsApp us at [YOUR NUMBER]
   ```

### 6.2 Webhook Configuration

Ensure webhook is set to fire on:
- ✅ Sale
- ❌ Refund (handle manually)
- ❌ Dispute (handle manually)

---

## Part 7: Testing the Full Flow

### 7.1 End-to-End Test

1. **Make Test Purchase** on Gumroad (use test mode or real $0.01 product)
2. **Check Google Sheet** - New row should appear automatically
3. **Verify Formulas** - License key and valid_till should populate
4. **Admin Activation** - Manually add license in admin area
5. **User Login** - Test account should see tool on dashboard
6. **Tool Access** - Click tool card, should load successfully

### 7.2 Common Issues

**Issue**: Row appears in Sheet but license_key is blank
- **Fix**: Check formula in column B, drag down from B2

**Issue**: Webhook not firing
- **Fix**: Check Gumroad webhook status, verify URL is correct

**Issue**: Wrong tool codes in Sheet
- **Fix**: Update product name mapping in Zapier/Make

**Issue**: User can't see tools after license created
- **Fix**: User must log out and log back in to refresh session

---

## Part 8: Admin Settings Configuration

Before going live, configure in `/admin` → **Settings** tab:

1. **Business Name**: PGRT Tools Portal
2. **WhatsApp Number**: +91 [YOUR NUMBER]
3. **UPI ID**: [YOUR UPI]
4. **Support Email**: support@pgrttools.com
5. **Payment Instructions**: Custom text for category pages
6. **QR Code**: Upload your payment QR code image

These settings automatically appear on all category pages.

---

## Part 9: Maintenance Tasks

### Weekly:
- Review Google Sheet for orphaned licenses (in Sheet but not in Supabase)
- Check for expired licenses and send renewal reminders

### Monthly:
- Export licenses to backup
- Review admin users list
- Update product pricing if needed

### As Needed:
- Add new tools in `/admin` → Tools tab
- Create new product bundles in `/admin` → Products tab
- Add/remove admin users in `/admin` → Admin Users tab

---

## Part 10: Future Automation (Optional)

To fully automate (no manual admin entry):

### Option 1: Zapier/Make Direct Database Insert
- Add Supabase module/action after Google Sheets
- Insert directly into `licenses` table via Supabase REST API
- Requires Supabase service role key (keep secure)

### Option 2: Custom Webhook Endpoint
- Create Next.js API route: `/api/webhook/gumroad`
- Receive Gumroad webhook directly
- Insert into both Google Sheet and Supabase
- More control but requires custom code

### Option 3: Google Sheets → Supabase Sync Script
- Google Apps Script to auto-sync new rows
- Runs every 15 minutes
- Checks for new Sheet rows, inserts into Supabase
- No manual admin entry needed

---

## Support Resources

- **Gumroad Webhooks**: https://help.gumroad.com/article/268-webhooks
- **Zapier Google Sheets**: https://zapier.com/apps/google-sheets
- **Make (Integromat)**: https://www.make.com/en/help/tools
- **Supabase REST API**: https://supabase.com/docs/guides/api

---

## Questions?

Contact super admins:
- vinpahilwani@gmail.com
- pgrtca@gmail.com
- deepapahilwani@gmail.com