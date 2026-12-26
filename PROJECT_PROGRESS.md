# CafeFinder QA Progress

## Completed Features

- Home, Explore, cafe detail, favorites, login, registration, profile, and search history routes are declared in `src/App.jsx`.
- Explore searches cafe name, neighborhood, city, category, description, and address; normalized matching ranks exact and prefix matches and offers keyboard-accessible suggestions.
- Nearby cafe listings can be fetched from the free OpenStreetMap Overpass API after the visitor opts in to location; results include available addresses, phone, website, hours, coordinates, an embedded map, and links to OSM. Results are cached locally, attributed, searchable, sortable, and available on detail/favorites pages. Sample entries are labeled and used as a no-location fallback.
- Cafe cards link to their matching detail route. Favorites toggle and persist in localStorage.
- Supabase auth integration now includes registration, login, verification redirects, password reset/update, session persistence, logout, and an auth context. Credentials are read from Vite environment variables; passwords are handled only by Supabase Auth.
- Profile edits use the RLS-protected `profiles` table. Favorites and search history remain browser-local and are namespaced by authenticated user.
- Empty states exist for search, favorites, and history; unknown cafe IDs show a not-found state. `CafeCard` is reused across Explore and Favorites.

## Incomplete Features

- There is no dedicated `/map` search route or synchronized map/list selection; cafe detail pages now show an embedded OpenStreetMap location preview. `/map` currently renders the generic not-found page.
- There is no admin dashboard; `/admin` also renders not found.
- Supabase environment values are now present in the local checkout; the profile migration and live RLS/auth integration status still need verification.
- The free public Overpass API has no app-specific availability guarantee; geolocation, network failure, and real device/browser behavior need manual verification. Cafe records may be incomplete or absent from OSM.
- No interactive map or automated tests are configured.

## Known Bugs and QA Limits

- Fixed during QA: the Explore submit button was not submitting the search form. It is now a submit control.
- Fixed during QA: ESLint included generated `.vite-cache` bundles. Both Vite cache directories are now ignored by ESLint and Git.
- No broken cafe images were found in source: cafe cards use text monograms, not remote image URLs. Runtime image/icon loading was not browser-verified.
- Browser checks could not run: the Vite server started, but the in-app browser returned connection refused/timeouts. Viewports at 375, 768, 1024, and 1440 px, mobile menu behavior, console output, and runtime localStorage flows remain unverified.
- Free API responses and browser geolocation have not been exercised from this environment; nearby cafes require HTTPS or localhost and explicit visitor action.

## Frontend UX Follow-up

- Added a keyboard-accessible skip link and an Explore action on the not-found page.
- Repositioned cafe-card labels to avoid competing badges on narrow cards; cafe details now include a favorite toggle.
- Search results announce the query, category filters have a labeled group, and long history entries wrap safely. Malformed stored profile/history entries are ignored.
- Replaced the placeholder `.example` email link in the footer with a working Explore link.
- Added a featured-cafe section to the home page using the shared cafe card component, reducing the empty space below the landing hero.
- Latest `npm.cmd run build` and `npm.cmd run lint` both pass. Browser behavior and responsive breakpoints remain unverified because the in-app browser cannot connect to the local Vite server.

## Testing Results

- `npm.cmd run build` — PASS after location/map detail updates; Vite reports a large JavaScript chunk (~531 kB minified).
- `npm.cmd run lint` — PASS after OpenStreetMap/search integration.
- Nearby API responses, location permission, map rendering, and autocomplete interactions — NOT RUN in a browser; API availability and browser location permission remain environment-dependent.
- Live auth, email verification, password recovery, protected-route, profile-RLS, cross-user access, and session-refresh scenarios — NOT RUN: no Supabase credentials are configured and the SQL migration has not been applied.
- Automated tests — NOT CONFIGURED (`package.json` has no test script; available scripts are dev, build, lint, and preview).
- Route and flow checks were inspected in source; they were not all exercised in a browser. No claim of runtime success is made for search, sorting, navigation, favorites persistence, forms, or profile editing.

## Overall Completion

**Estimated project completion: 70%.** This is a feature-weighted estimate based on implemented frontend, auth, and nearby search code; placeholder files do not count. Live Supabase verification, map discovery, and automated/browser QA account for much of the remaining work.

## Recommended Next Steps

1. Configure Supabase environment values and apply the profile migration; verify auth redirect URLs and email confirmation settings.
2. Run authenticated integration checks for registration, duplicate email, reset, protected routes, session refresh, logout, and profile RLS.
3. Manually verify location consent, nearby fetch success/failure, autocomplete keyboard controls, result details, and attribution in a browser.
4. Add an OpenStreetMap-based map view with cafe markers, accessible popups, and synchronized list selection.
5. Add automated tests and run browser QA at the requested widths, including overflow and console checks; define the admin use case before implementing its dashboard.
