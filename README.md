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
| `npm run apk` | Builds the Android app (see below) |
| `npm run preview` | Builds it, then serves `dist/` at `localhost:4000`, offline support included |

## Android app

The APK is this same web app wrapped with [Capacitor](https://capacitorjs.com). It has no internet permission, and Android's backup is off, so history only leaves the phone through Export.

You need Java 21 and the Android SDK (Android Studio installs both), with `ANDROID_HOME` set to the SDK folder.

1. Put `dry-release.jks` and `keystore.properties` in `android/`. They're ignored by git. Keep a copy somewhere safe: Android only updates an installed app if the new one is signed with the same key.
2. Raise `version` in `package.json`.
3. Run `npm run apk`. The result is `android/app/build/outputs/apk/release/app-release.apk`.

Export before uninstalling. Uninstalling erases the history.

## Host it

Upload the contents of `dist/` to any static host with HTTPS. It works from a subfolder too. Browsers need HTTPS (or `localhost`) to install the app and run it offline.

The browser ties history to the web address, so moving to a new address means exporting from Settings and importing again.

## Where things are

- `src/js/logic/`: dates, streaks, feeling scores and milestones. No browser code, all tested.
- `src/js/storage/`: saving on the device, export and import.
- `src/js/screens/`: one file per screen. The markup is in `index.html`.
- `src/js/device.js`: what differs between the browser and the Android app.
- `src/js/data/`: milestones and health wording. Add a milestone by adding a line.
