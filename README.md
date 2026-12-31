# Dry

A calm app for people who are quitting drinking. Mark each day, keep a streak, reach milestones. Everything stays on the device.

## Develop

| Command | What it does |
| --- | --- |
| `npm install` | Installs the tools |
| `npm run dev` | Serves the app at `localhost:3000` and reloads on changes |
| `npm test` | Runs the logic and storage tests |
| `npm run lint` | Checks the JS and SCSS |
| `npm run build` | Builds the finished app into `dist/` |
| `npm run preview` | Builds it, then serves `dist/` at `localhost:4000`, offline support included |

## Host it

Upload the contents of `dist/` to any static host with HTTPS. It works from a subfolder too. Browsers need HTTPS (or `localhost`) to install the app and run it offline.

The browser ties history to the web address, so moving to a new address means exporting from Settings and importing again.

## Where things are

- `src/js/logic/`: dates, streaks, feeling scores and milestones. No browser code, all tested.
- `src/js/storage/`: saving on the device, export and import.
- `src/js/screens/`: one file per screen. The markup is in `index.html`.
- `src/js/data/`: milestones and health wording. Add a milestone by adding a line.
