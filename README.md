# CafeFinder

CafeFinder is a React and Vite cafe discovery frontend. Explore can use nearby cafe listings from the free OpenStreetMap Overpass API after the visitor chooses to share browser location; featured sample cafes remain available as a fallback. Supabase Authentication handles account registration, login, password recovery, and sessions; Supabase PostgreSQL stores user profiles.

Nearby cafe lookup uses OpenStreetMap data and displays contributor attribution. The public Overpass API is community-operated and can be slow or temporarily unavailable; results are cached in the browser and sample data is used when a request cannot be completed.

## Run locally

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Fill the two Supabase values in `.env` before using registration, login, or protected pages. See [Supabase setup](supabase/README.md). Keep `.env` private; never use a service-role key in this browser app.

## Checks

```powershell
npm run lint
npm run build
```

No automated test runner is configured yet.
