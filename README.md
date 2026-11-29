# Boids

[![CI](https://github.com/bitNathan/angular-boids/actions/workflows/ci.yml/badge.svg)](https://github.com/bitNathan/angular-boids/actions/workflows/ci.yml)

See [Boids](https://en.wikipedia.org/wiki/Boids) in the browser [here](https://bitnathan.github.io/angular-boids/), with a nice UI, built using [Angular CLI](https://github.com/angular/angular-cli) and [PixiJS](https://pixijs.com/).

```bash
npm install
npm start          # dev server at http://localhost:4200
```

## Scripts

| Command          | What it does                        |
| ---------------- | ----------------------------------- |
| `npm start`      | Dev server with live reload         |
| `npm run build`  | Production build into `dist/boids/` |
| `npm test`       | Unit tests (Vitest) with coverage   |
| `npm run lint`   | ESLint                              |
| `npm run e2e`    | End-to-end tests (Playwright)       |
| `npm run format` | Format code with Prettier           |

## Testing & CI

- Unit tests print a coverage summary; the full HTML report is in `coverage/boids/index.html`.
- Before running e2e tests for the first time, install the browsers with `npx playwright install`.
- Every push and PR runs lint, format check, unit tests, build and e2e tests.
  `main` is protected: changes land through a PR once CI passes, and then deploy to GitHub Pages.

## Contributing

This is a personal hobby project, but issues and PRs are welcome. Please make sure `npm run lint`, `npm run format:check`, `npm test` and `npm run e2e` pass.

## License

[MIT](LICENSE)
