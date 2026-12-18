# Legal source update: December 17, 2026 (AI study aids removed)

For app PR #656 (the AI study aids, "Describe it, get a deck" and the Anthropic API are removed; the owner deleted the
provider key). Plain-language drafting, not legal advice; the owner reviews it. No archive file was added this time:
the prior text is the December 15 pages in git (commit 69b743a). Updated is December 17, 2026 on Privacy, Terms, EULA,
Acceptable Use, Cookies, Delete Your Account and AI Disclosure; no other policy changed.

- App-version notice (Privacy, Terms, EULA, Acceptable Use, Cookies): the "optional AI study aids, switched off" sentence
  now says the app no longer offers them and nothing is sent to an AI provider.
- Privacy: section 4 is now "Earlier Versions" (same number, same `#priv-3` anchor, new heading link
  `#4-earlier-versions`). What is sent, what comes back and the consent paragraphs are gone. Anthropic is removed from
  Service Providers. The records the retired aids left (`canvas_ai_uses`, `canvas_ai_consents`, `canvas_ai_reports`)
  are still disclosed, because app PR #656 keeps those tables and account deletion still clears them.
- Terms: sections 3, 4, 5 and 6 no longer describe study aids "if we turn them on". No section was added or removed.
- EULA: section 6 is now "Study Content, Crisis Resources & Doctrinal Neutrality" (same number, same `#eula-6`).
  Sections 4, 5.3, 6.1, 6.2, 7 and 13 no longer describe the study aids or name Anthropic.
- Acceptable Use: section 5 keeps its number and title; the "Study use only" rule (weekly allowance) is removed.
- AI Disclosure (`/ai/`): kept as a page, now says the app has no AI features. The AI-made sticker artwork notice stays.
- Left in place on purpose: the disclaimers about AI output from earlier versions, "No AI Training", AI-generated
  content rules for what users share, and the artwork notice. They are still true and protect the owner.
- **Owner to decide:** the app records Terms acceptance as version `2026-11-21` (`CURRENT_TERMS_VERSION`). No page on
  this site prints that string, so nothing here changes it. The Terms page date is now December 17, 2026.

# Legal source update: December 5, 2026 (Scripture Seals on profiles)

For app main b4e6eba4 (Scripture Seals on profiles, favorite verse). Plain-language drafting, not legal advice; the
owner reviews it. Prior page source (the live December 1 text with the December 2 additions) archived unmodified at
`legal-archive/policies-before-2026-12-05.txt`. Last Updated is December 5, 2026 on Privacy only; no other policy
changed.

- Privacy, Information We Collect: new paragraph "Your profile and your reading". Anyone who looks a reader up by
  Kingdom ID sees the chapter count and plan medals; the fellowship also sees Scripture Seals (chapters and times
  read) and the favorite verse. Worked out from Journey's marked days, nothing new recorded. Show my reading (Settings,
  Scripture Seals) hides it; blocked people see none of it. Matches app migration 20261205140000 and 20261205130000.
- Go live together with, or after, the production promotion of those migrations.

# Legal source update: December 1, 2026 (app 2.4, build 136)

For app version 2.4 (build 136, app main e06ade9b plus the version bump). Plain-language drafting, not legal advice;
the owner reviews it. Prior page source (the live November 12 text) archived unmodified at
`legal-archive/policies-before-2026-12-01.txt`. The November 21 draft in `~/Developer/mbl-website-ai` never went live;
some of its legal wording is reused where the code still matches. Last Updated is December 1, 2026 on Privacy, Terms,
EULA, Cookies and Acceptable Use; AI Disclosure, Purchases and Refunds and Subscription Terms say Updated December 1.

- App-version notice: version 2.4, Bible built in, Sermon Deck back, Zoom Canvas gone, AI study aids switched off
  (consent first if turned on), Lifetime only, no monthly plans; links the new archive.
- Bible: KJV, WEB, BSB bundled, 18 more downloaded book by book from our Supabase storage (no account details sent),
  all from eBible.org, which lists every one as public domain in the USA. EULA 5.2 rewritten.
- Sermon Deck: what is stored, fellowship-only sharing, live following, presenter music on the presenter's phone,
  PowerPoint read on the device (file not uploaded), PDF and picture export saved on the device, deletion.
- AI study aids: described as switched off and optional, with provider (Anthropic, Claude), what is sent, what comes
  back, what is kept (`canvas_ai_uses`, `canvas_ai_consents`, `canvas_ai_reports`) and limits. Nothing claims AI is live.
- Purchases: Lifetime only (RevenueCat, App Store, Google Play). Cloud plan and pool wording removed, except a line for
  anyone holding a monthly plan from an earlier version and the Cloud 20 / Cloud 50 commitment.
- Cookie table: `mbl_bible_translation_v1`, IndexedDB `mybiblelens_bible_text`, deck keys and IndexedDB
  `mbl-deck-store-v1`, `mbl:legal-acceptance:pending:v1`.
- **Owner to decide:** the app records Terms acceptance as version `2026-11-21` (`CURRENT_TERMS_VERSION`), while this
  page is dated December 1, 2026 and no November 21 page was ever published. The app code was not changed.

# Legal source update: November 12, 2026

For the Scripture Canvas app (app main 9c51f925). Goes live only with the Scripture Canvas App Store build, together
with the new home page; the store build before it still has Milestone. Plain-language drafting, not legal advice.
Prior page source archived unmodified at `legal-archive/policies-before-2026-11-12.txt`. Older archives are unchanged,
except that `policies-2026-10-28.html` now climbs one folder for its stylesheet, script, images and links.

- Removed features: Milestone, Scripture Seals, Prestige, the Scripture Book, Gather and Reflections left the app on
  November 10, 2026. The About list, Terms 3 (Description of the Service), the deletion list, the analytics labels, the
  CPRA notice at collection and the cookie table no longer describe them. Journey takes Milestone's place in the About
  list, in the app's own words.
- EULA 9: "Earned rewards. Anything earned with Scripture Seals stays yours" is removed because Seal rewards no longer
  exist and their grants were deleted. **Denzel to decide** what earlier earners keep once payments are switched on.
- Lifetime "unlocks every tool, look and room" (no games). Journey plans and Fellowship are still listed as free.
- Analytics labels are the ones the app sends today (canvas, plans for Journey, other); earlier labels are named as
  coming from earlier versions.
- Cookie table: key names checked in app code. `logos_reflections`, `mbl_milestone_plan_v1` and
  `mbl_welcome_tour_seen_v1` are no longer written (the app only removes them at account deletion);
  `mbl_tutorial_presented_v1:*` holds the tours you have seen. `mbl_milestone_sounds_v1` is still the real name of the
  sound setting.
- Delete Your Account: Apostle opens the Apostle card and Settings is a row on it (the profile dial is gone).
- Not legal prose, same page: nav links to the old Repository and Pricing sections become Scripture Canvas; the Support
  page's "Choose Your Sanctuary" button (to a pricing section that no longer exists) is gone; the About page no longer
  links to the private company site (founder story button, company link, press link).
- Last Updated is November 12, 2026 on Privacy, Terms, EULA, Cookies and Acceptable Use.

# Legal source update: November 2, 2026

From the legal review of November 2, 2026. Plain-language drafting, not legal advice. Prior page source archived at
`legal-archive/policies-before-2026-11-02.txt`. Older archives are unchanged.

- Reports: one promise, "We review reports within 72 hours", and "A person reviews reported content" for the staff line.
- Retention: backups up to 6 months and reports 2 years. **Denzel to confirm both periods.** The report purge job is in
  the app repo's `20261102120000_report_alerts.sql`; the 6 months must match the real backup settings.
- AI: removed the AI study claims on the home page, and the voice, AI interaction, Halo Vision, dream interpretation and
  crisis filtering lines from legal.html. Kept the AI Disclosure about artwork, the disclaimers about outputs from
  earlier versions, and the Acceptable Use restrictions on AI features "offered in earlier versions or may offer in the
  future". Voice input left the app on September 23, 2026, so the CCPA 12-month list was accurate until then.
- Store wording: the home page now says you read in your own Bible, and the app tracks your reading and holds your
  reflections.
- Providers and cookies: Resend, Formspree, Google Translate. The cookie table is rewritten from the storage keys the
  app and site really use.
- EULA: section 24 holds Apple's required clauses and the developer name and address. Church and group use is carved
  into section 1. Section 5.2 no longer describes reading text. The contracting party did not change.
- Data export: described as the manual process it is. Section references fixed. `security.txt` publishes with
  `.nojekyll`. Unverifiable absolutes softened (audit logging, subprocessor contracts, incident response plan).
- Support address: info@mybiblelens.us everywhere. Mailboxes are not tested.
- **For the lawyer to confirm:** the governing-language clause in Terms section 14 and EULA section 22 (review L11).
- Not changed, waiting on a lawyer or Denzel: H1, H2 (including "Operated by Denzel Rigaud" and the footers), H4, H5, M3,
  M4, M5, M10, M11, M14, L6 to L10, L12, L13.

# Legal source update: November 1, 2026

Name only: the company is registered in Florida as EXPECTEDEND LLC, so legal.html and index.html now say exactly that,
including schema legalName. No terms changed. Prior source archived at `legal-archive/policies-before-2026-11-01.txt`.

This is plain-language drafting, not legal advice.

# Legal source update: October 28, 2026

Prepared for the payment plan (purchases built in the app, switched off until launch) and App Store version 2.2. Source
of truth for the purchase wording: `~/Desktop/Mybiblelens/MyBibleLens-Purchase-Legal-Draft.md`, rewritten so every
sentence is true both before and after purchases launch ("where your version of the app offers them"). No prices on
the website; prices stay in the app. The prior page source is archived unmodified at
`legal-archive/policies-before-2026-10-28.txt`.

- App-version notice (Privacy, Terms, EULA, Cookies, Acceptable Use): describes version 2.2 and later, links both
  archives. It was invisible (dark text in the dark page hero) since October 11; `style.css` now gives it light text.
- Privacy: Purchases paragraph, RevenueCat and App Store / Google Play as providers, Microsoft sign-in, CCPA lines
  without AI prompts or Dream Journal, financial-incentive line.
- Terms: Description of the Service lists what is free and what Lifetime and Cloud plans add, where offered.
- EULA: license grant by plan; section 5.3 and 6 describe earlier AI features as retired; 6.3 matches the app (988 link
  in Settings, no content scanning); section 7 AI providers; section 9 Purchases and Subscriptions (Lifetime, Cloud
  plans, pools, storage limits, refunds, deletion, earlier purchases); sections 11 and 17 name both stores.
- Delete Your Account page (added October 14): purchase records listed as deleted; deleting does not cancel a
  subscription.
- Acceptable Use: no AI-assisted moderation claims. Refund page and Subscription Terms page (Apple's auto-renewal facts,
  plan table without prices). Footer link "Purchase Model" is now "Subscription Terms".
- Terms: sections 7 (Pure Existence Exchange affiliate disclosure) and 8 (Health Claims Disclaimer) removed at the
  owner's direction; those features never shipped in the app. Later sections renumbered 7 to 17; anchors unchanged.
- Not changed: operator name, trademark list (still names Pure Existence Exchange), DMCA.

Verification: Prettier check passed; smoke 56 passed; visual 7 passed, 1 skipped, 4 failed on the same obsolete Canvas
mockup baselines noted below. Checked at 375px: no horizontal scroll, notice readable, table fits.

This is plain-language drafting, not legal advice.

# Legal source update — October 11, 2026

Source edits prepared for the owner-authorized publication. Preserve Expected End LLC as operator, as instructed. No trademark/DMCA registration claim is verified.

Updated current-service disclosures, consented account-linked analytics, local fonts, AI-assisted artwork and retired purchases/AI. Existing rights and historical purchases remain subject to original terms. Copyright notice/counter-notice procedure retained; unsupported registration-pending claim removed.

DMCA/trademark verification is explicitly excluded by the owner and is being handled in another chat. Outstanding operational evidence includes applicable processing bases, retention jobs, provider agreements and historical processing. Public App Store version 1.8 was inspected: it still lists purchases and earlier features. Policy copy now distinguishes the newer build and links an unmodified archive of the prior policy source. Authenticated App Store Connect access failed at the browser connection layer; private settings and age rating were not changed. No legal clearance or safe-harbor certification is implied.

Font licenses and pinned source checksums are in fonts/. No schema, account deletion, RLS or Edge Function changes.

Owner confirmed minimum age 13+ on October 11, 2026. Privacy, Terms and EULA now match signup. Higher local age/parental permission requirements still apply; this copy change does not implement age verification or a parental-consent service. Trademark paperwork remains with the owner.

## Verification for this publication

- Prettier format check passed.
- Full desktop/mobile smoke: 56 passed on the final two-worker run. The earlier mobile scroll-halo timing failure also passed on focused rerun.
- Visual suite: seven passed, one intentional skip; four Canvas checks reference an obsolete mockup (old hero image/text and nonexistent `.feature-chapter`). `git show HEAD:mockups/canvas-spotlight.html` already contains the new structure. These are existing baseline drift, not changes introduced by local font hosting; baselines were not blindly replaced.
- Prepared changes are static files only: no app state/types, database, RLS, Edge Functions, deletion, realtime or saved user data changed.
