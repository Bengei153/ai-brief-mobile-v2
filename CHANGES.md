# AI Brief 1.1.1: Google Play Billing + Capacitor 8

## What changed
- **Play build has no promo-code box** (codes stay a website feature). Premium from the website or a promo code still works in the Play app, because Premium belongs to the account.
- "Manage subscription in Google Play" only shows for people who subscribed through Google Play; others see "Active until <date>".
- **Capacitor 6 to 8, Android 16 (API 36)**: required by Google Play for new apps. Gradle 8.14, Java 21, Node 22. Safe-area handling updated for Android's edge-to-edge screens.
- **Premium with Google Play Billing** in the Google Play build (`npm run build:play`, uses `.env.play`). The website and the downloadable APK keep Paystack. The server verifies every purchase with Google (patch in `backend-patch/02-google-play-billing`).
- Restore purchases, automatic re-check on app launch (this is how renewals arrive), and Manage subscription.
- Announcement buttons that point at the website's Premium page open the in-app Premium screen in the Play build.
- The release workflow now builds two files from one tag: `ai-brief.apk` (website payments) and the `.aab` (Google Play Billing).
- Support email is now aibriefin@gmail.com.
- Fixed missing utility styles that squashed icons on the Premium screens.

## Start here
`docs/GOOGLE_PLAY_BILLING.md` then `docs/PRODUCTION_CHECKLIST.md`.

## Not verified here
- Android code and Gradle settings could not be compiled (no Android SDK). The first GitHub Actions run is the test.
- Real purchases need a phone with the app installed from a Google Play testing track.
- Both backend patches are uncompiled C#; run `dotnet build`.
