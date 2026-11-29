# Agents

Boids flocking simulation built with Angular 21 (standalone components) and PixiJS.
It's a public repo deployed to GitHub Pages. Keep changes simple and readable, and avoid adding dependencies or abstractions unless they're needed.

## Layout

- `src/app/boid.ts`: the boid model and flocking rules. The tuning constants are at the top.
- `src/app/pixi-boid.ts`: Pixi rendering helpers.
- `src/app/boid-sim/`: the component that hosts the Pixi canvas and the sim loop.
- `src/app/header/`, `footer/`, `landing/`: UI components.
- `public/`: static assets.
- `e2e/`: Playwright tests. `playwright.config.ts` is at the root.
- `.github/workflows/gh-pages-deploy.yml`: Builds and deploys on every push to `main`.

## Commands

- `npm start`: dev server (http://localhost:4200)
- `npm test`: Vitest unit tests (`*.spec.ts` next to the source files)
- `npm run lint`: ESLint
- `npm run e2e`: Playwright
- `npm run build`: production build

Run `npm test` and `npm run lint` before you call a change done.

## Conventions

- Use one folder per component (`name.ts`, `.html`, `.css`, `.spec.ts`).
- Put sim logic in `boid.ts` and keep it free of Angular, so it's easy to unit test.

## Cautions

- A push to `main` deploys to production straight away. Don't push or commit unless asked.
- Don't commit `dist/`, `test-results/` or `playwright-report/` (they're in `.gitignore`).
- The app is served under `/angular-boids/`, so asset paths must work with that base href.