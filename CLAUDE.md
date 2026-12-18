# CLAUDE.md — MyBibleLens marketing site

This file guides Claude Code when working in the **MyBibleLens website repo** (`mybiblelens.us`). For the iOS app, see `/Users/denzelrigaud/Developer/Mybiblelens/CLAUDE.md`.

## What this repo is

A single-page marketing site served from GitHub Pages at **mybiblelens.us**. Plain HTML + CSS + vanilla JS, no build step. Tooling exists only for **automated testing + formatting** — do not introduce a bundler, framework, or SSR layer without an explicit user ask.

| Path                                                  | Purpose                                                                                                                                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                                          | Landing page (hero · five rooms · Scripture Canvas · Bible · Sermon Deck · Home · Journey · Today's Illumination · themes · privacy · FAQ · footer). One file, inline CSS + JS. |
| `legal.html`                                          | Privacy / Terms / EULA / About / Mission. All legal copy lives here.                                                                                                            |
| `style.css`                                           | Styles for legal.html, cancel.html, success.html. The landing page carries its own inline `<style>`.                                                                            |
| `app.js`                                              | JS for legal.html. The landing page carries its own inline scripts.                                                                                                             |
| `success.html`, `cancel.html`, `update-password.html` | Stripe redirect + auth pages. Stripe is currently dormant — don't extend these without user direction.                                                                          |
| `assets/`                                             | Static images. `assets/app/` = real app screens (local test account); `assets/live/` = app modules bundled with esbuild.                                                        |
| `mockups/`                                            | Live demos shown in iframes (Canvas, Friends & Fellowship, Today's Illumination), built from the app's own code.                                                                |
| `tests/`                                              | Playwright smoke + visual regression suite.                                                                                                                                     |

## Commands

```bash
npm run dev               # local preview at http://localhost:8765
npm run format            # Prettier write
npm run format:check      # Prettier check (CI uses this)
npm run test              # All Playwright tests (smoke + visual)
npm run test:smoke        # Smoke / behavior tests only
npm run test:visual       # Visual regression only (local — see note below)
npm run test:ci           # What CI runs (smoke only)
npm run test:update       # Update visual-regression baselines (only after intentional UI change)
npm run test:headed       # Playwright with visible browser
```

### Visual regression is local-only

Pixel baselines are captured on macOS. Linux Chromium in CI renders text at
different sub-pixel heights — the section's measured height shifts, so the
diff fails before running. **CI runs only smoke tests.** Run
`npm run test:visual` locally before intentional UI changes to confirm
what moved. (TODO: capture Linux baselines via `mcr.microsoft.com/playwright`
in Docker if we ever need cross-platform visual coverage.)

## Brand identity (locked — match the iOS app)

- **Tagline:** "Bringing you closer to God in an exciting and easy way!" (verbatim, with exclamation)
- **Framing:** "The Sanctuary App for Christianity" (primary descriptor — capitalized, exact wording across site/socials/schema; softened 2026-11-02 by Denzel: never say "world's first" without proof). "Bible Productivity App" is allowed only as a secondary SEO descriptor in body copy, never the lead. NEVER "Christianity app" as a standalone label.
- **Palette** (warm only — no cool tones):
  - Parchment `#F5F2ED` · Deep Brown `#3D2B1F` · Dark BG `#1A1008`
  - Gold `#b6751d` · Gold Pressed `#9a6218` · Gold Light `#D4921F`
  - Ember Gold `#D4921F` · Halo Gold `#F0C850`
- **Fonts:** Hammersmith One (display) · Inter (body), self-hosted in `fonts/` (English visitors load nothing third-party; Google Translate only after a non-English pick)
- **No cool blue / no neon / no electric.** Sanctuary palette only.

## No prices on the site

The site shows **no prices, seats, cloud-storage plans or "upgrade"** anywhere (smoke-tested). Free and Lifetime may be
named, never with a price: the FAQ "Is MyBibleLens free?" says what Free includes and that Lifetime is a one-time purchase,
and Lifetime-only features (Sermon Deck, stickers, Lasso, LED pen, Scripture notes, most themes and looks) are marked as
part of Lifetime. Purchase terms live only in legal.html, which is edited separately.

## What is live in the app (updated 2026-11-26)

- Shared canvases are on in production since 2026-11-13: fellowship only (Kingdom ID friends), editors plus up to 50
  viewers, no public links. Sermon decks (added 2026-11-21) share with the fellowship the same way.
- Owner approved exception (December 2, 2026; branch `feature/deck-public-viewer`): a deck owner can make a
  view-only **public link** and QR code to a Sermon Deck. It opens `deck/index.html` here (`/deck/#<token>`, token in the fragment), which shows slide
  pictures and follows the presenter. The page talks only to this site and the app's Supabase project
  (`deck-public` Edge Function, `get_public_deck_position` RPC) with the publishable key, has its own strict CSP and
  `noindex`, and is disallowed in robots.txt. It does nothing until the app's server switch
  (`app_private.deck_public_settings.enabled`) is on. Do not add it to the sitemap or link it from the landing page.
  The same decision lets a deck author put web links on slides; in the app they open only on the tapping device,
  through the "Leaving the app" confirm. The viewer page shows pictures only, so it never carries those links.
- The island bar has five stops: Home, Scripture Canvas, Sermon, Journey, Apostle Profile. Zoom Canvas and Flow are gone.
- The Bible is built in: KJV, WEB and BSB offline, 18 more Bibles fetched book by book on first read and kept on the device (eBible.org).
- The app has no AI features (the AI study aids were removed on 2026-12-17, app PR #656): never mention AI on the landing page.
- Android is in a Google Play closed test: leave it off the page until it is public. Never write "coming soon".
- The app has 44 languages.

## UX rules (the sanctuary feel)

- **Heavenly motion only.** Subtle glow, slow rotations, breath-like pulses. No bouncy/spring or jarring transitions.
- **Apple-quality easing:** 180–220ms with `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Always pair animations with `@media (prefers-reduced-motion: reduce)`.**
- **Mobile-first.** Audit every change at 375px viewport (iPhone SE).
- **Contrast audit on every background change.** A dark-section background swap can leave dark-on-dark text invisible (it has happened — that's why we have visual regression now).
- **`text-wrap: balance`** on all H1/H2.

## Before declaring any UI change done

Run these in order:

1. `npm run format` — Prettier sweep
2. `npm run test` — Playwright smoke + visual regression
3. Local preview at `localhost:8765`, eyeball at desktop + 375px mobile width
4. Read the actual rendered HTML for any newly-painted section to check contrast
5. Confirm no console errors in the browser devtools

## Don't auto-push

Per `feedback_dont_auto_push_to_github.md` — never run `git push` without explicit user direction. Lint + commit locally; wait for "push it" / "big 3" / similar.

## Visual regression baselines

Live in `tests/__screenshots__/`. If a baseline diff is **intentional** (you changed the design on purpose), run `npm run test:update` and commit the new baselines alongside the code change. If a baseline diff is **unexpected**, treat it as a real regression and fix the code.

## CI

GitHub Actions workflow at `.github/workflows/ci.yml` runs `format:check` + Playwright on every push to `main` and on PRs. Don't merge if CI is red.
