# Supabase setup

## 1. Create and configure a project

Create a Supabase project. In **Authentication → URL Configuration**, set the local site URL (usually `http://localhost:5173`) and allow these redirect URLs:

- `http://localhost:5173/profile` for email verification.
- `http://localhost:5173/reset-password` for password recovery.

If Vite runs on a different host or port, allow the matching URLs too. Enable email/password sign-in in the Auth provider settings. When email confirmation is enabled, new users must verify their address before they receive a session.

## 2. Apply the profile migration

Open the project's **SQL Editor**, create a query, paste the contents of [`migrations/202612060001_profiles.sql`](migrations/202612060001_profiles.sql), and run it. It creates `public.profiles`, backfills existing auth users, enables RLS, limits row reads and updates to the matching `auth.uid()`, and creates/updates profile rows from trusted auth events. There is intentionally no client insert policy; the database trigger creates rows.

## 3. Configure local environment variables

Copy `.env.example` to `.env`, then set:

- `VITE_SUPABASE_URL`: the Project URL from **Project Settings → API**.
- `VITE_SUPABASE_ANON_KEY`: the public anon/publishable key from the same page.

Restart Vite after editing `.env`. Never put the service-role key in a `VITE_` variable or browser code. `.env` is ignored by Git; `.env.example` contains placeholders only.

## 4. Verify auth flows

Run `npm run dev`, register with a valid email and a password of at least 8 characters containing uppercase, lowercase, and a number. If confirmation is on, follow the email link, then sign in. Test password recovery using the link on the sign-in form. Favorites, Profile, and Search History require a valid session. The SQL RLS rules also prevent one authenticated user from reading or editing another user's profile.

The app cannot complete these flows until a project is configured and the migration is applied. No real credentials are included in this repository.
