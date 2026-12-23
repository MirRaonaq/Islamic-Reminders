# Islamic Reminders

Islamic Reminders is a planned quick reference for everyday Sunnah duas and
etiquette. The current scaffold shows a placeholder home page; it does not yet
include reminder content, installation, or offline support. See the [product
spec](docs/spec.md).

## Run locally

Use Node.js 24 and npm:

```sh
npm ci
npm run dev
```

Open the URL Vite prints (by default, `http://localhost:5173/Islamic-Reminders/`).

```sh
npm run lint       # ESLint and formatting checks
npm run format     # Apply Prettier formatting
npm run typecheck
npm test
npm run build      # Write production files to dist/
```

## Ask tab retrieval evaluation

See the [benchmark results](eval/RESULTS.md) for the labeled query set,
retrieval and refusal metrics, and reproduction steps. The Python benchmark is
separate from the PWA and its build.

## Deploy

Set **Settings > Pages > Build and deployment > Source** to **GitHub Actions**
before the first deployment. Pushes to `main` build and deploy `dist` to
<https://mirraonaq.github.io/Islamic-Reminders/>.
