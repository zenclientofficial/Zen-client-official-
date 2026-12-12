# ZEN CLIENT Website

A Minecraft-inspired static website with a Supabase-powered protected admin panel.
Deploy the frontend to Vercel; Supabase provides authentication, database, and persistent file storage.

## Project files
- `index.html` — public landing page and downloads
- `admin.html` — admin login and upload dashboard
- `app.js`, `admin.js` — frontend logic
- `style.css` — responsive Minecraft-inspired dark/blue theme
- `config.js` — Supabase project URL and public anon/publishable key
- `supabase/setup.sql` — database tables, storage bucket and Row Level Security policies

## 1. Create Supabase project
1. Create a project at https://supabase.com/.
2. Open **Project Settings → API** (or API Keys) and copy the Project URL and anon/public key.
3. Edit `config.js` and replace the two placeholder values.
4. Do not put a `service_role` or secret key in this frontend project.

## 2. Create the first admin
1. In Supabase, open **Authentication → Users → Add user**.
2. Create your admin email/password. Disable public sign-ups in Authentication settings.
3. Copy the user's UUID from the Users page.
4. Open `supabase/setup.sql`. Replace `YOUR_ADMIN_AUTH_USER_UUID` with that UUID.
5. Run the complete SQL script in **SQL Editor**.

Only a UUID inserted into `public.admin_users` is authorized. The database and Storage RLS policies enforce this; hiding the admin page is not the security mechanism.

## 3. Deploy to GitHub and Vercel
1. Create a GitHub repository, upload all project files (keep the `supabase` folder).
2. In Vercel, import that repository.
3. Framework preset: **Other**. Build command: leave blank. Output directory: `.` (or leave default if Vercel detects static output).
4. Deploy. The site uses root-level static files and ES modules; no build step is required.
5. Open `/admin.html`, sign in, and upload APK/ZIP releases.

## 4. Upload rules and storage
- The starter panel accepts `.apk` for Android APK and `.zip` for source code ZIP.
- The UI currently caps a single upload at 100 MB. The Supabase bucket is configured to 100 MB too. Check your Supabase plan limits and raise both limits only if your plan supports it.
- The bucket is public so visitors can download files without accounts. Upload and delete require an authenticated user whose UUID is in `admin_users`.
- Uploaded files remain in Supabase Storage until an authorized admin deletes them. Do not delete the bucket or Supabase project if you want to keep files.
- The current implementation does not overwrite files; each upload creates a unique object path, so older releases remain available.

## Security notes
- Never share your admin password.
- Never add a Supabase service-role key to `config.js`, GitHub, or any browser JavaScript.
- For best security, enable email confirmation if appropriate, use a strong unique password, and protect your Supabase account with MFA.
- Public visitors can read the release metadata and download public release files. Do not upload private or unreleased confidential files to this public bucket.
