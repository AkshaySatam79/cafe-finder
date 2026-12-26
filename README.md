<<<<<<< HEAD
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
=======
# cafe-finder
A full-stack location-based web app for discovering, comparing, and finding nearby cafés using maps, location services, and smart ranking.
# ☕ CafeFinder

A location-based café discovery web application.

## Features

- 📍 Current location detection
- ☕ Nearby café discovery
- 🗺️ Interactive map
- ⭐ Café ratings
- 📏 Distance calculation
- 🧠 Custom café ranking
- 🔎 Sorting
- 🧭 Google Maps navigation

## Tech Stack

Frontend:
React + JavaScript

Backend:
Node.js + Express.js

APIs:
Google Maps
Google Places
Browser Geolocation

## Architecture

...

## Screenshots

...

## Installation

...

## Environment Variables

...

## API Documentation

...

## Future Features

...

## Author

Akshay Satam
>>>>>>> c661b71e20ee847ddacd2f49b4470a07dbdaa4cd
