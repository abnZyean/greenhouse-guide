# Greenhouse Guide for Android

An offline Android app built from the Low-Budget Greenhouse Guide website, in English, বাংলা and Deutsch, for rural Bangladesh, Dhaka rooftops and German gardens.

| Tab | What it does |
| --- | --- |
| **Today** | The season's advice, what to sow, plant and harvest this month, your next tasks, and a climate check (thermometer reading in, advice out). |
| **Guide** | Every chapter of the website, stored on the phone, with search. |
| **Calendar** | Sowing, planting and harvest months for each crop. Tap a crop to add it to the planner. |
| **Budget** | The website's cost estimator with large controls, a cost split, and saved and shareable estimates. |
| **Planner** | Add a crop or the week-by-week build plan and get tasks with a morning reminder. |

The app asks for no internet permission. The only permissions are notifications (reminders) and start-on-boot (to keep reminders after a restart).

## Get the APK

Every push that touches `android-app/` or the website pages runs the **Android app** workflow (`.github/workflows/android-app.yml`). The APK is attached to the workflow run, and it is published under **Releases**: `android-latest` from `main`, `android-preview` from any other branch.

## Build it yourself

You need Node 18+, JDK 17 and the Android SDK (Android Studio installs it).

```
cd android-app
npm install
npm run build:web        # copies the website's chapters into app/src/main/assets/www
./gradlew assembleRelease
```

The APK is written to `app/build/outputs/apk/release/app-release.apk`. To try the screens in a browser first: `npm run preview`.

## How it is put together

- `web/` is the app itself: plain HTML, CSS and JavaScript, no framework. `web/data/crops.js` holds the crop calendar, the season advice, the build plans and the estimator rates.
- `tools/build-web.mjs` reads the website's `index.html`, `style.css` and `script.js` from the repository root and turns them into the offline guide and its search index. When the website's text changes, the next build of the app carries the change.
- `app/` is a small Android shell (Java, no libraries): a WebView that serves the bundled pages, plus reminders, sharing and backup.

## Signing

Builds are signed with `sideload.keystore`, kept in this repository so that each build can update the one before it. That key is public. Before publishing on Google Play, create a private key and set the repository secrets `GG_KEYSTORE_BASE64`, `GG_KEYSTORE_PASSWORD`, `GG_KEY_ALIAS` and `GG_KEY_PASSWORD`; the workflow then uses it instead.

All prices and timings in the app are rough estimates, as on the website. Fonts: Fraunces, Hind Siliguri and JetBrains Mono (SIL Open Font License).
