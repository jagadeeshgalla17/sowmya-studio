# Digital Print & Photo Studio — Next.js + Supabase

Full-stack business website for a local Indian Digital Print & Photo Studio built with **Next.js (App Router)**, **Tailwind CSS**, and **Supabase** (PostgreSQL, Auth, Storage).

## Routes & Features
- **Landing Page (`/`)**: No pricing displayed anywhere; uses **Send to Print** and **Contact for Quote** buttons. Showcases Xerox & Document Printing, Lamination, WhatsApp Printing (floating & inline **Send on WhatsApp**), PVC Card Printing, Custom Photo Frames, Mug Printing, and T-Shirt Printing.
- **In-Shop Quick Drop (`/quick-print`)**: No-login, no-personal-info counter drop page. Generates a bold Walk-In Token Number (`SHOP-401`, `SHOP-402`, ...) and uploads 100% uncompressed files (`<= 50 MB`) directly to Supabase Storage via server-generated Signed Upload URLs.
- **Customer Portal (`/login`, `/signup`, `/dashboard`)**: Remote customers register/sign in with Name, Phone/WhatsApp, Email, and Password, upload up to 50 MB of raw uncompressed files, and track status (`Pending`, `Printed`, `Completed`) + 20-day deletion countdown.
- **Admin Panel (`/admin`)**: Strictly restricted to `sowmya@studio.com` via Next.js `proxy.ts`, server-side check, and PostgreSQL RLS. Features **Online Customer Orders** and **In-Shop Walk-In Drops** tabs, one-click **Download Original (Uncompressed)** Signed URLs, **WhatsApp Customer** button, status updates, and immediate order + storage deletion.
- **Auto-Delete Cron (`/api/cleanup` + `vercel.json`)**: Runs daily at `02:00 UTC` via Vercel Cron (secured by `CRON_SECRET`) to delete all orders and storage files older than 20 days.

---

## Step-by-Step Setup: Supabase & Vercel

### 1. Run `supabase/schema.sql`
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the full contents of `supabase/schema.sql`, and click **Run**.

### 2. Create Admin User (`sowmya@studio.com`) & Disable Email Confirmation
1. In Supabase Dashboard, go to **Authentication -> Providers -> Email**:
   - Turn **OFF** **"Confirm email"** so customers and the admin can log in immediately without email verification.
2. Go to **Authentication -> Users -> Add user -> Create new user**:
   - **Email**: `sowmya@studio.com`
   - **Password**: `8328300947`
   - Check **Auto Confirm User** and click **Create user**.

*(Optional SQL alternative if creating via SQL Editor—the Dashboard UI above is recommended)*:
> Supabase manages password hashing internally via GoTrue, so creating `sowmya@studio.com` with password `8328300947` in **Authentication -> Users -> Add user** ensures immediate login compatibility.

### 3. Configure Environment Variables
Copy `.env.example` to `.env.local` for local development:
```bash
cp .env.example .env.local
```
Fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (required by `/api/quick-print/*` and `/api/cleanup`)
- `CRON_SECRET` (random secret string for `/api/cleanup`)
- `NEXT_PUBLIC_WHATSAPP_NUMBER` (e.g., `919876543210`)

### 4. Run Locally & Deploy to Vercel
```bash
npm install
npm run dev
```
Push to GitHub and import into [vercel.com](https://vercel.com), add the same environment variables in Vercel Project Settings, and deploy. `vercel.json` automatically configures the daily 20-day cleanup cron job.
