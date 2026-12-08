# AI Brief mobile — parity + premium redesign

Copy these files over your `AI-Brief-Mobile` project (same folder structure), then:

```bash
npm install
npm run build          # now refuses to build without a server address (see below)
npx cap sync android
# then rebuild the APK in Android Studio
```

## 1. Everything the web version has is now in the app
Synced from the current web project (these were behind or missing):
- **New:** announcements admin, promo codes (admin panel + redeem box), built-page frame, `announcements.ts`, `promos.ts`
- **Updated:** Admin page, Tools, Projects/Project detail, My pages, Create page, Premium, Mark chat, AI tool discovery, benchmarks admin, premium subscribers, share menu, API client, ingestion/created-pages APIs
- **Stay-signed-in fix** from the web (`authStore.tsx`, `client.ts`): the app no longer drops your session on a failed profile fetch, which also made commenting fail
- Kept the app-only pieces: native shell, Alerts screen, runtime server address

## 2. Spotlight and comments are now easy to reach
- **Spotlight** is the card right under the top story on Home and the first thing on the Tools tab (before: bottom of Home).
- **Comments**: a floating action bar while reading (Comment · Bookmark · Share). *Comment* jumps to the discussion and opens the keyboard. Redesigned comment box for phones: growing text field, character count, image upload, clear error messages when posting fails (before: failed silently), confirm-before-delete, loading and empty states. Same component for article and Community comments.
- **More** (bottom-right tab) opens a sheet with *every* section: Articles, Videos, Guides, Courses, Spotlight & tools, Make money, Projects, Community, Benchmarks, Premium, plus Bookmarks, My pages, Alerts, Interests, Admin, dark mode, sign in/out.
- The weekly-brief signup (was only in the hidden website footer) is on Home.

## 3. New look and motion
Researched current mobile design guidance and applied it:
- Content-first screens (no desktop marketing heroes), greeting + shortcut rail on Home, compact filters
- Floating glass tab bar with a spring-animated indicator; bottom sheets with drag-to-dismiss
- One design system (`src/styles/mobile-premium.css`): tonal palette, hairline borders, layered shadows, 22–28px radii, 48px touch targets, light + dark
- Motion as a system (`src/lib/motion.ts`): only `transform`/`opacity` are animated (GPU-composited), springs for movement, short ease-outs for fades, press feedback on every tappable, skeleton shimmer, scroll-in reveal, page transitions; everything switches off under *Reduce motion*

## 4. Why a build can't silently go "demo" again
`.env.production` contains the API address that was already inside your previous APK (`https://ainews-6bc7.onrender.com/api`). `npm run build` runs `scripts/check-env.mjs` first and stops if no address is set.

## Known gaps / notes
- Announcement **pop-up for users**: the web project only contains the *admin* side of announcements (create/edit). There is no user-facing pop-up code in the web or the app, so I did not add one without knowing the backend endpoint the app should call.
- Your previous APK contains a `MobileHome` screen that is not in the source zip, so the repo and that APK had drifted apart. The new Home replaces it.
- I could not build the APK here (no Android SDK). The web bundle builds and type-checks cleanly, and I checked it at 390×844 in light and dark mode.
