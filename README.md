# David's app installers

Builds downloadable installers for every website in `apps.json`:

| Platform | File |
|---|---|
| Windows | `<app-id>-windows.exe` |
| Mac (Intel + Apple silicon) | `<app-id>-mac.dmg` |
| Linux (any distro, Steam Deck) | `<app-id>-linux.AppImage` |
| Linux (Ubuntu / Debian) | `<app-id>-linux.deb` |
| Android | `<app-id>-android.apk` |

iPhone, iPad and Chromebook use each site's own "Install app" button (no file).

Each app shows the live website and keeps a saved copy of everything it loads. The installer also carries a
saved copy made at build time, so the app opens and works with no internet from the very first launch.
Sign-in, purchases and syncing resume when the connection is back.

Stable download links (always the newest build):
`https://github.com/<owner>/<repo>/releases/latest/download/<app-id>-<platform>.<ext>`

## Building
GitHub Actions (`.github/workflows/build.yml`) builds everything on Windows, Mac and Linux machines on every push
to `main`, every Monday, or on demand (Actions → Build installers → Run workflow).

Secret: `ANDROID_KEYSTORE_B64` — the Android signing key (base64). Without it a one-time key is used and phones
can't update in place.

## Adding an app
Add an entry to `apps.json` (`id`, `name`, `url`, `icon`, `color`) and push.

## Signing (optional, later)
Windows/Mac installers are unsigned. To remove the first-open warnings, add a Windows code-signing certificate
(`WIN_CSC_LINK`, `WIN_CSC_KEY_PASSWORD`) and an Apple Developer ID certificate + notarization
(`CSC_LINK`, `CSC_KEY_PASSWORD`, `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, `APPLE_TEAM_ID`) as repository secrets.
