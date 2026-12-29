# FocusFlow Pomodoro Timer — pilot build source

A self-contained, offline-first productivity timer designed for a free Microsoft Store pilot.

## Run locally

Serve this folder over localhost or HTTPS (service workers do not run from `file://`):

```sh
python3 -m http.server 8000
```

Open `http://localhost:8000/mozastore-pilot/` if serving from the parent directory, or serve this directory as the root.

## Included
- Focus / short break / long break timer, with 15 / 25 / 50-minute presets and custom durations
- Optional sound and notifications
- Daily session, minutes and cycle stats
- Local-only storage, no analytics, ads, accounts, or data collection
- PWA manifest, offline service worker, app icons, accessible controls, responsive and dark-mode styling
- Microsoft Store listing draft and privacy notice

## Verification status — 29 Dec 2026
The local PWA was exercised in desktop Chromium on Linux through its live UI. The smoke test covers the 15/25/50-minute presets; focus/break modes; start, pause, resume, reset; one completed focus session and cycle stats; settings/task/stat persistence; clear-stats; and offline reload served from the service-worker cache. No uncaught page errors occurred. See `TEST-REPORT.md` and `tests/test-focusflow.js`. To rerun on Linux, install Playwright (`npm install --no-save playwright@1.58.0`), run `python3 -m http.server 8765` from this folder, then run `node tests/test-focusflow.js` in a second terminal; the test expects `/usr/bin/chromium`.

The two `store/screenshot-*.png` files are genuine 1920×1080 captures of the running PWA UI, replacing the earlier mockups. They were captured in desktop Chromium, not from an installed Windows package; use them for review, not as proof of Windows installation.

## Still required before Store submission
This remains a tested PWA source project, not a signed MSIX/AppX package, and it has not been installed or tested on Windows. Microsoft’s current PWA Store flow requires the PWA to be published on HTTPS and Partner Center product-identity values obtained after reserving a product name. Neither a public deployment nor a product/name reservation was made. The explicit task boundary was to stop before reservation/submission. See `WINDOWS-PACKAGING.md` for the exact dependency. No product, package or certification was submitted. Paid monetization also remains blocked pending the separate Microsoft tax-profile mapping ticket.
