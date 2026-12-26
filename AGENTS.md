# Repository Guidelines

## Project Structure & Module Organization

This repository is a React 19 single-page app built with Vite. Application entry points are `src/main.jsx` and `src/App.jsx`; shared navigation and footer components live in `src/components/`. Put page-specific styles in `src/App.css` and global styles in `src/index.css`. Store imported images and other bundled assets in `src/assets/`; static files served as-is belong in `public/`. Vite writes production output to `dist/`.

## Build, Test, and Development Commands

Run commands from the `cafefinder/` directory:

- `npm install` installs dependencies from the lockfile.
- `npm run dev` starts the Vite development server with hot reload.
- `npm run build` creates the production bundle in `dist/`.
- `npm run preview` serves the production bundle locally for review.
- `npm run lint` runs ESLint across the project.

There is currently no test script or test framework configured. Run the build and lint commands before submitting changes.

## Coding Style & Naming Conventions

Use the existing JavaScript and JSX style: two-space indentation, single-quoted imports and strings, and no semicolons. Name React components and component files in PascalCase (for example, `Navbar.jsx`); use camelCase for functions and variables. Keep reusable interface elements in `src/components/`, and use semantic HTML with accessible labels and focus states. ESLint uses the flat configuration in `eslint.config.js`, including React Hooks and React Refresh rules.

## Testing Guidelines

Automated tests are not yet set up. For changes, run `npm run lint` and `npm run build`, then manually check affected routes and responsive layouts in the browser. If tests are introduced, colocate them with the feature or use a dedicated `src` test directory and document the chosen command here.

## Commit & Pull Request Guidelines

Git history is not available in this checkout, so no established commit convention could be confirmed. Use concise, imperative commit subjects (for example, `Add cafe detail page`). Pull requests should explain the user-visible change, include relevant issue links, list verification performed, and attach screenshots for visual changes.

## Configuration & Generated Files

Keep dependency versions reproducible through `package-lock.json`. Do not commit `node_modules/` or generated `dist/` output. Keep secrets out of source and browser-exposed environment variables; Vite client variables are bundled into public assets.
