# Agents

Boids flocking simulation built with Angular 22 (standalone components) and PixiJS.
It's a public repo deployed to GitHub Pages. Keep changes simple and readable, and avoid adding dependencies or abstractions unless they're needed.

## Layout

- `src/app/boid.ts`: the boid model and flocking rules. The tuning constants are at the top.
- `src/app/pixi-boid.ts`: Pixi rendering helpers.
- `src/app/boid-sim/`: the component that hosts the Pixi canvas and the sim loop.
- `src/app/header/`, `footer/`, `landing/`: UI components.
- `public/`: static assets.
- `e2e/`: Playwright tests. `playwright.config.ts` is at the root.
- `.github/workflows/ci.yml`: lint, format check, unit tests (with coverage), build and e2e on every push and PR.
- `.github/workflows/gh-pages-deploy.yml`: builds and deploys on every push to `main`.
- `.github/dependabot.yml`: weekly npm and monthly Actions update PRs.

## Commands

- `npm start`: dev server (http://localhost:4200)
- `npm test`: Vitest unit tests (`*.spec.ts` next to the source files), with a coverage report in `coverage/boids/`
- `npm run format` / `npm run format:check`: Prettier
- `npm run lint`: ESLint
- `npm run e2e`: Playwright
- `npm run build`: production build

Run `npm run lint`, `npm run format:check`, `npm test -- --watch=false` and `npm run e2e` before you call a change done.
Add or update tests with behaviour changes, and don't let coverage of `boid.ts` drop.

## Conventions

- Use one folder per component (`name.ts`, `.html`, `.css`, `.spec.ts`).
- Put sim logic in `boid.ts` and keep it free of Angular, so it's easy to unit test.

## Testing notes

- jsdom has no canvas, so unit tests must not start a real Pixi `Application`. Fake `PixiBoid` (see `boid-sim.spec.ts`).
- E2E tests run against Chromium, Firefox and WebKit. WebKit is launched without `GIO_MODULE_DIR`, because the VS Code snap terminal sets it and that breaks WebKit (see `playwright.config.ts`).

## Cautions

- `main` is protected: it needs a PR with passing CI checks ("Lint, unit tests & build" and "E2E tests (Playwright)"). If you rename those jobs, update the branch protection rules too.
- Merging to `main` deploys to production. Don't push, open PRs or merge unless asked.
- Don't commit `dist/`, `coverage/`, `test-results/` or `playwright-report/` (they're in `.gitignore`).
- The app is served under `/angular-boids/`, so asset paths must work with that base href.
