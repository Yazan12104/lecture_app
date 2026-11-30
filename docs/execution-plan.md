# Execution Plan — Customer App

> Companion to `app-design.md` (screens, navigation, D1–D8) and `global roles.md` (feature architecture).
> This document plans **how** we build, in four phases. It does not change any locked decision.
>
> Status: **Phase A complete and green.** Phase B0 is next, gated on design-system review.
> All decisions in §7 are closed; R1/R3/R7/R11 are closed with them.

---

## 0. Inputs and rules

| Input | Role |
|---|---|
| `app-design.md` | Authoritative for screens, routes, access model, decisions D1–D8 |
| `global roles.md` | Authoritative for folder structure, import rules, state conventions |
| 10-screen visual reference (Arabic, RTL) | UI inspiration only — tokens, layout patterns, tone |

**Conflict rule:** the docs win. Anything in the image that contradicts a locked decision is listed in §1.3 and is **not** built. New conflicts not on the user's list are flagged, not silently resolved.

**Phase rules**

- **A** — scaffolding only. One `<Text>` per screen. The full graph must run on a device.
- **B** — UI shells with realistic hardcoded data inside each screen. No API, no React Query, no backend running.
- **C** — swap mock → real per feature. UI layer must not change.
- **D** — edge cases, real empty/error states, design-system pass.

---

## 1. Read of the visual reference

### 1.1 What the image actually shows

Ten phone frames, Arabic RTL, for a psychology programme at Homs University.

| # | Screen | Contents |
|---|---|---|
| 1 | Splash / Welcome | Full-bleed navy, line-art brain logo, app name + university, tagline, lavender pill CTA, campus silhouette |
| 2 | Year picker | Back header, 2×2 grid of numbered cards (1–5), selected card filled lavender |
| 3 | Semester picker | Back header, two large cards with calendar icon chips, decorative books/psi illustration |
| 4 | Subject list | Back header, inline search field, 5 rows: coloured icon chip + subject + "core subject" + chevron |
| 5 | Subject detail | Navy header with title + breadcrumb + gear, hero illustration, 2×2 coloured content grid (Courses, Question Bank, Summaries, Emergency Plan), tab bar |
| 6 | Courses list | Filter chips (All / Completed / Incomplete), rows with play button, title, duration, green completion check, sticky "Continue" CTA |
| 7 | Quiz | "Question 3 of 10" + bar, question, four option cards, green correct state, feedback card, Prev/Next |
| 8 | Summary reader | Type tabs (Summaries / Past papers / Courses), document title, headings, bullets, "Remember" callout, sticky "Continue reading" |
| 9 | Emergency plan | Navy header, amber "You are not alone" callout, numbered repeated-topics list, key-ideas checklist, sticky "Start now" |
| 10 | Profile | Navy header with avatar + name + year, three stat cards (completed courses, weekly goals, average progress), menu rows (statistics, subjects, notes, settings, help), tab bar |

**Visual language to adopt**

- **Palette (approximate — confirm against the real palette):** navy `#16233F`–`#1B2A4A`; lavender primary `#8B90E8`–`#9EA2F2`; lavender-tinted background `#EEF0FB`; white cards; ink `#1B2A4A`; muted `#6B7280`; success `#2FA36B`; amber `#F2A33C`; danger `#EB6B6B`.
- **Shape:** cards 16–20px radius, pills for CTAs, icon chips 12–14px radius, soft low-opacity shadows.
- **Structure:** full-width navy header with back arrow and optional breadcrumb; content on a light background; sticky full-width CTA at the bottom; 2-column icon-card grids; 4-tab bar.
- **Tone:** friendly, academic, uncluttered. Generous spacing, bold headings, short subtitles.
- **Type:** looks like a rounded Arabic face (Cairo/Tajawal family). English equivalent would need a matching geometric sans.

### 1.2 Image screen → our screen

| Image | Ours | Note |
|---|---|---|
| 1 Splash | `Welcome` | Direct |
| 2 Year picker | `Years` | Grid pattern reused as-is |
| 3 Semester picker | `Semesters` | Direct |
| 4 Subject list | `SubjectsList` | Icon chips + chevrons reused |
| 5 Subject detail | `SubjectDetail` | **Card labels must change** (see 1.3) |
| 6 Courses list | `ContentList` (Emergency Plans) | Play/duration replaced by pages |
| 7 Quiz | `HtmlViewer` | **Only the chrome**; the quiz itself is backend HTML (D8) |
| 8 Summary reader | `PdfViewer` | Reader chrome reused; type tabs are not |
| 9 Emergency plan | `PdfViewer` | Reader chrome reused |
| 10 Profile | `Profile` | Stats must change (see 1.3) |

### 1.3 Conflicts

**A. Already on your list — doc wins, not built**

1. Native quiz UI with options/answer checking → `HtmlViewer` only.
2. Profile progress/score stats → dropped (D8).
3. "Question 3 of 10" → belongs inside the HTML.
4. Tab labels → mapped to Home / Browse / Orders / Profile.

**B. New conflicts — doc wins, I will not port these**

5. **"Courses" as video content.** The image's Courses cards use play buttons and "30 minutes" durations. The app has no video and no durations; Emergency Plans and Summaries are PDFs with page counts. → Card becomes "Emergency Plans", meta becomes "12 pages".
6. **Completion filter + green checks per lecture.** Only PDFs have progress; HTML banks have none. → Filter chips allowed on PDF lists only (`All / Read / Unread`), never on banks.
7. **Past papers as a sub-tab inside Summaries.** The doc makes Past Exams its own section with its own `ContentList`. → Four peer sections on `SubjectDetail`; no type tabs inside the reader.
8. **Subject detail grid shows Courses / Question Bank / Summaries / Emergency Plan.** The doc's four are Emergency Plans / Summaries / Past Exams / Question Bank. → Re-label the grid; "Courses" and "Past Exams" are not interchangeable.
9. **Settings gear in every content header.** The doc puts Settings under Profile only. → Remove from `SubjectDetail` / `ContentList` / viewer headers; keep the back arrow.
10. **"My statistics" screen** (إحصائياتي) — not in the doc. → Drop the row.
11. **"Notes"** (الملاحظات) — no notes feature in the doc. → Drop the row.
12. **"Weekly goals"** (أهداف أسبوعية) — gamification, not in the doc. → Drop.
13. **"85% average progress"** — an aggregate the doc does not define. → Drop (D-3: no statistics).
14. **Third tab = Statistics.** The doc's third tab is Orders. This is not a label swap — it is a different screen, and the image gives us no reference for Orders. → Tab 3 is Orders; its UI is invented from the token language.

**C. Answered — decisions locked (§7)**

15. **Arabic / RTL.** The reference is fully Arabic RTL; the doc previously assumed English. **Closed: Arabic RTL from day one** (D-1). English is out of v1. B0 applies `I18nManager`, logical start/end, mirrored chevrons, an Arabic font, and per-feature `copy.ts`.
16. **Subject icon + hero art.** The image uses a per-subject icon and an illustration. **Closed: backend `iconKey` + a local asset map** (D-2). No image URLs in `Subject`.
17. **Profile aggregates.** **Closed: identity + menu only, no statistics** (D-3). The image's stats are not built.
18. **Inline search vs modal.** **Closed: both** (D-4) — inline filter on `SubjectsList`, global `Search` modal stays.

**D. Gaps — no reference exists, we design from the tokens**

Auth (login/register/reset), the entire payment flow, lock badges/upsell sheet, Orders, Search, all empty/loading/error states, and the QR screen. Expect one design-review cycle on these.

---

## 2. Phase A — Scaffolding

**Exit criterion:** on a device, all **25 registered screen routes** open (26 screens — the two readers share `ContentViewer`), back works, tab bar hides on root screens, and no screen has more than one `<Text>`.

| # | Task | Produces | Verified by |
|---|---|---|---|
| **A1** | **Entry-point switch.** Remove `expo-router` from dependencies and `app.json` plugins/experiments; add root `index.ts` that registers `src/app/App`; set `main` in `package.json`; delete the empty root `App.tsx`; rename app `name`/`slug`; replace the `scheme` with a unique one (e.g. `psyapp`) | A non-router Expo entry | `npx expo start` boots with no router warnings; app icon/name show the real product name |
| **A2** | **Providers + root component.** Fill `src/app/App.tsx` and `providers.tsx`: SafeAreaProvider, StatusBar, NavigationContainer | App shell | Renders a placeholder; no red screen |
| **A3** | **Navigation dependencies.** `npx expo install @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs react-native-screens react-native-safe-area-context` (last two already present) | Installed, compatible versions | `npx expo-doctor` passes |
| **A4** | **Theme tokens.** `shared/theme/`: colors, typography, spacing, radii, shadows, barrel | Single source for all visual constants | Every Phase A placeholder reads colors from tokens, not hex |
| **A5** | **Minimal primitives.** `Screen`, `Text` only — enough for placeholders | Safe-area wrapper + typed text | Placeholders use them; no raw `View` for page background |
| **A6** | **Route types.** `navigation/types.ts`: `RootStackParamList`, `AuthStackParamList`, `MainTabParamList`, typed screen props helper, global navigation typing | The navigation contract for the whole app | `npx tsc --noEmit` passes; a deliberately wrong param fails |
| **A7** | **Auth stack.** `navigation/AuthStack.tsx` + 5 placeholder screens | Welcome → Login ⇄ Register, Forgot → Reset | Each transition works on device |
| **A8** | **Main tabs.** `navigation/MainTabs.tsx` with 4 tabs and icons; four one-screen stacks (Home, Browse, Orders, Profile) | Tab bar + per-tab stacks | Tabs switch, state is preserved, labels are Home/Browse/Orders/Profile |
| **A9** | **Root stack.** `navigation/RootNavigator.tsx`: conditional Auth vs Tabs, plus all root-level routes (SubjectDetail, ContentList, ContentViewer, Search modal, 4 purchase routes, OrderDetail, MySubjects, EditProfile, ChangePassword, Settings, Support) | Full graph | See route checklist below |
| **A10** | **Dev route map.** `__DEV__`-only screen listing every route with a navigate button | Guarantees "all routes reachable" before real screens exist | Every route opens from it; back returns |
| **A11** | **Deep linking.** `navigation/linking.ts` for `subject/:id`, `order/:id`, `reset?token=`; update `app-design.md` §4.3 if the scheme changes | Working links | `npx uri-scheme open psyapp://subject/s1 --android` (dev build; Expo Go uses `exp://`) |
| **A12** | **Path alias + import boundaries.** Confirm `@/` resolves in Metro; add `eslint-plugin-boundaries` with app / navigation / feature / shared layers and the `global roles.md` §6 rules | Enforced architecture | A temporary `features/auth → features/catalog` import fails lint |
| **A13** | **Config.** `shared/config/env.ts` (API URL, content origin placeholder), `.env.example` | One place for environment | Import resolves; value is `undefined`-safe |
| **A14** | **Feature skeletons.** 26 screen files + one `index.ts` barrel per feature (auth, home, catalog, reader, purchase, library, profile) | Folder shape from `global roles.md` | Deleting a feature folder breaks only `navigation/` |
| **A15** | **Verification pass.** `npx tsc --noEmit`, `npx expo lint`, device run, deep link, boundary test | Green baseline | Checklist signed off |

**Route checklist (25 routes / 26 screens):** Welcome, Login, Register, ForgotPassword, ResetPassword · Home · Years, Semesters, SubjectsList, SubjectDetail, ContentList, Search · **ContentViewer** (dispatches to `PdfViewer` / `HtmlViewer` by `type`, per `app-design.md` §5.4) · UnlockSubject, PaymentInstructions, SubmitTransaction, OrderSubmitted, Orders, OrderDetail · MySubjects · Profile, EditProfile, ChangePassword, Settings, Support.

> The earlier draft listed `PdfViewer` and `HtmlViewer` as two routes. The locked doc registers **one** `ContentViewer` route; the two screens are renderers behind it. That is why the route count is 25, not 26.

### 2.1 Phase A status — 2026-11-29

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Pass |
| `npx expo lint` | Pass, 0 warnings |
| `npx expo-doctor` | 21/21 checks pass |
| `npx expo export --platform android` | Pass — 973 modules bundled from `index.ts` |
| `npx expo export --platform web` | Pass — single-page output from `index.ts` (648 modules) |
| Boundary test: `features/auth → features/catalog` | Fails lint as intended (`boundaries/dependencies`) |
| Deep-import test: `@/features/auth/screens/LoginScreen` | Fails lint as intended (`no-restricted-imports`) |
| Route graph | 5 auth screens + 4 tabs (6 tab destinations) + 15 root screens + dev route map |
| Route walkthrough (web runtime) | **25/25 screen routes opened**, back stack popped correctly, auth switch both ways, `PdfViewer`/`HtmlViewer` dispatch correct, tab state preserved |
| Deep-link path | `SubjectDetail` updated the URL to `/subject/subject-1`; the route opened |
| Entry point | `main: index.ts`; `expo-router` not a dependency; scheme `psyapp` |
| Re-verification 2026-11-30 | Pass after `global.d.ts` lint suppression and the RN 0.88 `StatusBar` fix |
| Device pass (A15) | Confirmed by the product owner in Expo Go; navigation and screens look correct |

Four notes for the reviewer:

- **`web.output` changed from `static` to `single`.** Expo's static/server web output requires `expo-router`; with React Navigation the correct value is `single`. Without this, `expo start --web` refuses to start. Android/iOS are unaffected.
- **Expo Router detection is cosmetic.** `src/app/` exists because `global roles.md` requires it, so Expo CLI prints "Using src/app as the root directory for Expo Router" during export. The bundle still enters through `index.ts`; no router runtime is used. `expo-router` remains only as a transitive dependency of `expo`'s CLI, not in `package.json`.
- **Device verification is now closed.** This machine has no Android SDK/emulator (`adb` and `emulator` are absent), so the automated walkthrough ran in the web runtime. The physical-device pass in A15 was done by the product owner in Expo Go on 2026-11-30 and passed.
- **Re-run caught one typing break.** Re-running `tsc` on 2026-11-30 failed on `StatusBar backgroundColor`, which React Native 0.88 removed for edge-to-edge. The prop was dropped (the bar is transparent and the screen background shows through); `tsc` and `lint` are green again. This is exactly why the checks were repeated before reporting.

**Deep links need a session.** `psyapp://subject/:id` and `psyapp://order/:id` are registered only in the authenticated stack. Open the dev route map, switch to authenticated, then test the link. `psyapp://reset?token=` works unauthenticated.

**Deliberately not in A:** axios, React Query, secure storage, WebView, PDF.js, clipboard, FlashList, images, i18n library. They arrive with the phase that uses them. Arabic copy and RTL layout start at B0.

---

## 3. Phase B — UI shells

**Exit criterion:** the app runs with the backend switched off; every screen is fully designed with 3–5 realistic rows and all four states (content, loading, empty, error) reviewable on a device.

**Phase B0 is a hard gate:** no feature screens until the design system exists. Otherwise 26 screens drift.

### B0. Design system (first)

| # | Task | Produces |
|---|---|---|
| B0.1 | Token pass against the real palette | Final colors, type scale, spacing, radii, shadow levels |
| B0.2 | Primitives | `Button` (primary/secondary/ghost/destructive; loading, disabled), `Input` (label, helper, error, secure), `Text`, `Card`, `ListRow`, `IconChip`, `Chip`, `StatusBadge`, `Divider`, `Avatar` |
| B0.3 | Layout patterns | `AppHeader` (navy, back, breadcrumb, optional action), `SectionHeader`, `StickyFooter`, `Screen` |
| B0.4 | Domain components | `LockBadge`, `LockOverlay`, `PriceTag`, `ProgressBar`, `UpsellSheet`, `CopyField`, `QRPanel` |
| B0.5 | States | `EmptyState`, `ErrorState`, `Skeleton` (list + detail + reader variants) |
| B0.6 | Review aid | `DebugStateSwitch` — `__DEV__`-only chips to flip content/loading/empty/error, so states are reviewable without a backend |
| B0.7 | Accessibility baseline | Min touch target 44, labels on icon-only buttons, dynamic type tolerance |
| B0.8 | **RTL + Arabic copy foundation** | `I18nManager` (allow + force RTL), logical `start`/`end` instead of `left`/`right`, mirrored chevrons, Arabic font, per-feature `copy.ts`. No English literals in screens |

### 2.2 B0 status — 2026-11-30

**Done and green.** B0 is the gate for every Phase B screen.

| Area | Delivered |
|---|---|
| Palette | Light-only navy + lavender, semantic tokens, subject accents, states, disabled/focus/skeleton |
| Type | IBM Plex Sans Arabic 400/500/600/700, loaded at runtime via `useFonts` (works in Expo Go), Arabic line heights, 10 variants |
| RTL | `I18nManager.allowRTL + forceRTL` on native, `dir="rtl"` + `lang="ar"` on web, `directionalIcon` for chevrons, right-aligned text by default |
| Copy | `shared/copy/common.ts` + `navigation.ts`; all native header and tab titles are Arabic |
| Components | `Text`, `Screen`, `Button`, `IconButton`, `TextField`, `Card`, `ListRow`, `Badge`, `Chip`, `Divider`, `Avatar`, `ProgressBar`, `PriceTag`, `Header`, `BottomSheet`, `EmptyState`, `ErrorState`, `LoadingState`, `Skeleton` |
| Review aid | `__DEV__`-only `DevDesignSystem` gallery reachable from the dev route map — the whole kit on one screen, in Arabic |
| API seam | `EXPO_PUBLIC_API_BASE_URL` + `EXPO_PUBLIC_CONTENT_ORIGIN`, typed `api` client with timeouts, normalised `ApiError` codes, `NOT_CONFIGURED` when the URL is empty, React Query client/provider |
| Types | `User`, `Year`, `Semester`, `Subject`, `SubjectAccess`, `ContentItem`, `SubjectOffer`, `PaymentConfig`, `Paginated<T>` |
| Verification | `tsc` pass, `lint` 0/0, web walkthrough of the gallery: RTL, all four font weights, buttons, fields, badges, rows, states, sheet, no console errors |

Two fixes came out of the visual pass: primary CTAs now use navy text on lavender (white on lavender was 2.9:1), and `danger` was darkened to 5.1:1. Active tab tint uses `primaryStrong` (5.4:1).

**Rules from here on:**

- No raw hex in screens — tokens only.
- No inline Arabic in product screens — `features/<x>/copy.ts` only.
- Layout uses `start`/`end`; physical `left` only for intentionally physical chrome (the dev FAB).
- Directional icons go through `directionalIcon`; never a literal chevron in a product screen.
- Mocks live only in `features/<x>/data/mock.ts`, imported through one selector; no inline sample arrays in screens.
- Every screen exposes four render branches: content, loading, empty, error.

### 2.3 Phase B patch plan

Phase B is too large for one review. Each patch below is self-contained, ends green, and is reviewable on a device.

| Patch | Screens / scope | Exit criterion |
|---|---|---|
| **B0** ✓ | Design system + API seam + gallery | Gallery reviewed on device |
| **B1a** | Welcome + auth header/illustration language | Welcome matches the reference; RTL and font approved |
| **B1b** | Login + Register | Forms, validation copy, inline errors, loading/disabled |
| **B1c** | ForgotPassword + ResetPassword | Sent/success states, token param, mismatch error |
| **B2a** | Years + Semesters + SubjectsList | Grid/cards/list, inline search, lock/price badge |
| **B2b** | SubjectDetail (5 access states) + `LockBadge`/`LockOverlay`/`UpsellSheet` | All five banners/CTAs reviewable via dev switch (M4 folded here) |
| **B2c** | ContentList + Search modal | Section filters, free/locked rows, recent/empty search |
| **B3a** | PdfViewer shell | Chrome + loading/error/expired/403 states, no engine yet |
| **B3b** | HtmlViewer shell | Same chrome; backend-HTML panel; no quiz UI |
| **B4a** | UnlockSubject + PaymentInstructions | Summary, benefits, copy fields, QR panel, steps |
| **B4b** | SubmitTransaction + OrderSubmitted | Validation, duplicate error, success summary |
| **B4c** | Orders + OrderDetail | Five statuses, filters, timeline, rejection reason |
| **B5a** | Home | Greeting header, banner, continue, my subjects, featured |
| **B5b** | MySubjects | Progress rows, empty state |
| **B6a** | Profile + EditProfile | Identity + menu only (no stats), read-only phone |
| **B6b** | ChangePassword + Settings + Support | Forms, toggles, FAQ accordion |

**Mock removal is per patch, not per phase.** When a backend endpoint lands, that patch's `data/mock.ts` is replaced by `api/<thing>.ts` + `hooks/use<Thing>.ts`; the screens already have the four branches. No feature may keep a mock for one field and call the API for another.

**Backend readiness mapping:** `EXPO_PUBLIC_API_BASE_URL` stays empty until the first endpoint exists. `api` throws `NOT_CONFIGURED` immediately, so screens show the unavailable state instead of hanging. When C1 (auth) lands, `configureApiAuth({ token, unauthorized })` is wired to the session store and the app switches from the dev session toggle to real tokens.

### B1. Auth (image: screen 1; rest invented)

| Screen | Placeholder data | Patterns from the image |
|---|---|---|
| Welcome | App name, university, tagline, 3 value bullets | Full-bleed navy, line-art mark, lavender pill CTA, silhouette |
| Login | Sample phone, sample error copy | Navy header + back, white form card, primary CTA, inline error |
| Register | Sample name/phone, terms copy | Same form system; password rules as helper text |
| ForgotPassword | Sample phone, "sent" copy | Single field, success state |
| ResetPassword | Token, new/confirm passwords | Mismatch error, success state |

### B2. Catalog + access (image: screens 2–5)

| Screen | Placeholder data | Patterns |
|---|---|---|
| Years | 4 years + subject counts | 2×2 numbered grid, lavender selected state |
| Semesters | 2 semesters | Two large cards, calendar icon chip, decorative illustration |
| SubjectsList | 5 subjects: code, credits, icon key, price, lock state | Inline search, coloured icon chips, chevron, lock/price badge |
| SubjectDetail | One `partial` subject: 4 section counts, price 250 ETB, progress, continue item | Navy header + breadcrumb, 2×2 coloured section grid, access banner, sticky unlock CTA, continue CTA |
| ContentList | 5 Emergency Plans: index, pages, free/locked, read progress | Filter chips (PDF only), rows with status, sticky continue |
| Search | 2 recent searches, 5 results | Search field, result rows, empty state |

`SubjectDetail` must be reviewable in **five** access states: free, partial, locked, pending, unlocked. These are the same screen with different banners/CTAs — one file, a dev state switch.

Access components (`LockBadge`, `LockOverlay`, `UpsellSheet`) are built here, not as a separate milestone. In `app-design.md` §10 this was M4; it has no screens, so it folds into B2.

### B3. Reader shells (image: screens 8–9)

| Screen | Placeholder data | Patterns |
|---|---|---|
| PdfViewer | Title, 12 pages, current page 4 | Navy top bar (back, title, page x/y), page surface, bottom prev/next, resume banner; states: loading, error, expired, 403 |
| HtmlViewer | Bank title + kind | Same chrome; body is a neutral panel labelled "backend HTML renders here"; states: loading, load error, expired, 403 |

No quiz UI in B. The shell only proves the chrome and the error states. Real PDF.js rendering, HTML sandboxing and the navigation guard are Phase C. D13 fixes the engine, so B3 does not need a dev build.

### B4. Purchase (no image reference — designed from tokens)

| Screen | Placeholder data | Patterns |
|---|---|---|
| UnlockSubject | Subject, price, 4 benefits, free-rule text | Summary card, check list, sticky price CTA |
| PaymentInstructions | Account name/number, amount, order code, 3 steps | QR panel (placeholder), copy fields, numbered steps, warning, sticky "I've paid" |
| SubmitTransaction | Sample tx number, duplicate error copy | Form, helper text, validation + server-error states |
| OrderSubmitted | Order code, review SLA | Success mark, summary card, 3 CTAs |
| Orders | 5 orders: pending, approved, rejected, awaiting payment, expired | Status filter chips, cards with status badge, empty state |
| OrderDetail | One rejected (with reason) + one approved | Navy header, status timeline, reason callout, sticky retry |

This is the least-referenced flow in the image. Budget a review cycle.

### B5. Home + library (image: screen 10 for the header/pattern language)

| Screen | Placeholder data | Patterns |
|---|---|---|
| Home | User, 1 pending order, 2 continue items, 4 my subjects, 3 featured | Navy greeting header, banner card, horizontal cards, icon shortcuts |
| MySubjects | 4 subjects with PDF progress | Grid/list, progress bars, empty state |

### B6. Profile (image: screen 10, minus the excluded stats)

| Screen | Placeholder data | Patterns |
|---|---|---|
| Profile | User, menu rows (no stats — D-3) | Navy header + avatar, menu list, logout |
| EditProfile | Name/email; phone read-only | Form |
| ChangePassword | — | Form + errors |
| Settings | Language, notifications, theme, clear cache, version | Menu rows with toggles/chevrons |
| Support | Phone/Telegram, 4 FAQs, legal links, version | Contact cards, accordion |

**Optional screens, not in the 26:** OTP, Notifications, Downloads, Bookmarks. Build only if §7 decides they are in v1.

**Phase B order:** B0 → B1 → B2 → B3 → B4 → B5 → B6. Rationale in §6.

---

## 4. Phase C — Integration

### 4.1 The seam (how UI stays untouched)

Phase B screens are written as **three render branches** driven by two constants at the top of each file:

- `PREVIEW_STATE` — `content | loading | empty | error`
- `MOCK_*` — the hardcoded data, typed with the real `shared/types`

Phase C swaps only those two inputs for a hook. The JSX does not change, because every branch already exists.

Per feature, three mechanical steps:

1. Move the mock into `features/<x>/data/mock.ts` (no UI change).
2. Add `api/` + `hooks/use<Thing>.ts` returning the same typed shape, with `isLoading` / `isError` / `data`.
3. Replace the two constants with the hook and map query flags onto the existing branches; delete `PREVIEW_STATE` and the mock.

**Definition of done per feature:** no `MOCK_` or `PREVIEW_STATE` left in that feature, no screen mixes mock and API, all four states driven by the query, and a manual pass against seeded data.

### 4.2 Feature order and backend needs

| # | Feature | Endpoints needed | Blocking questions |
|---|---|---|---|
| C1 | auth | login, register, refresh, me, forgot/reset | Token shape, refresh strategy |
| C2 | catalog + access | years, semesters, subjects, subject detail, contents | Exact `ContentItem` / `SubjectAccess` JSON; `iconKey` |
| C3 | reader — PDF | document URL (signed), progress POST | TTL, 403 body, PDF.js bundle/asset strategy |
| C4 | reader — HTML | bank HTML URL (signed) | **Content origin domain** (needed for the whitelist), sample HTML |
| C5 | purchase | payment config, orders create/patch/list/detail | Status enum names, idempotency, rejection reasons |
| C6 | home | dashboard aggregate | Fields for continue-reading + pending banner |
| C7 | library / profile | subjects-with-access, profile update, password | — |
| C8 | cleanup | remove all mocks, final error mapping | — |

### 4.3 What the backend team must deliver, in order

1. **Contract freeze** (before B ends): exact JSON for `Subject`, `ContentItem`, `SubjectAccess`, `Order`, `Dashboard`; status enums; error envelope with codes (`LOCKED`, `DUPLICATE_TX`, `URL_EXPIRED`).
2. **Seed data that matches the B mocks** (same IDs and counts) so C is a drop-in.
3. **Signed-URL spec**: TTL, whether headers/cookies are required, 403 shape.
4. **Content origin domain** for the WebView whitelist — cannot implement §5.4.1 without it.
5. **One sample PDF + one sample HTML bank** early, before C3/C4.
6. **Payment config** with the real QR/account data shape.
7. **PDF.js asset decision** — bundled locally (preferred, works offline and keeps the content origin clean) vs served. The app team can decide this without the backend, but it must be settled before C3.

### 4.4 Integration rules

- A feature is merged only when complete; until then it stays mocked on its branch. No screen may call the API for some data and use a mock for the rest.
- Every 403 from a viewer maps to the existing upsell sheet, never a raw error.
- 401 maps to logout + return to Login, preserving the intended route.
- No feature ships with a `TODO` in place of an error state.

---

## 5. Risks and pushback

| # | Risk | Impact | Mitigation / pushback |
|---|---|---|---|
| R1 | ~~**Language/RTL undecided**~~ **Closed (D-1)** — Arabic RTL locked | — | Applied from B0: `I18nManager`, logical start/end, mirrored chevrons, Arabic font, `copy.ts` |
| R2 | **No API contract before B** | 26 screens built on assumed shapes; C becomes a redesign | Add a contract-freeze gate between A and B (types + JSON examples only) |
| R3 | ~~**PDF engine choice affects the whole workflow**~~ **Closed (D-5/D13)** — PDF.js in WebView | — | Review in Expo Go. Revisit only on a hard blocker in B3 |
| R4 | **WebView security is untestable in B** | §5.4.1 could fail on device late | C4 spike: real origin + hostile fixtures (redirect, `file://`, `window.open`), test iOS and Android |
| R5 | **Palette/logo still pending** | Token churn late in B | Tokens only, no hex in screens; accept one re-theme pass |
| R6 | **Payment flow has no visual reference** | More review cycles, possible redesign | Design it in B4 and review before C5 |
| R7 | ~~**Profile stats from the image conflict with D8**~~ **Closed (D-3)** — identity + menu only | — | No stats are built |
| R8 | **"No half-integrated feature" vs uneven backend delivery** | Blocked merges or mixed states | Feature branches + per-feature DoD; sequence C by backend readiness |
| R9 | **26 screens is a lot of review surface** | Slow feedback, inconsistent UI | B0 design system + 3 reference screens reviewed first, then batch by feature |
| R10 | **No automated tests** | C regressions | At minimum a manual QA script per feature; consider a smoke test for auth + purchase |
| R11 | ~~**Deep-link scheme `app://` is not unique**~~ **Closed** — scheme is `psyapp://` | — | `app-design.md` §4.3 updated |
| R12 | **Arabic strings hardcoded instead of centralized** | Copy churn across 26 screens | All copy in per-feature `copy.ts` from B0; no literal UI strings in screens |

**Where I would push back now:** the phase order is sound and the two earlier blockers are closed. The remaining pushback is **R2**: freeze the data contract before B0, not during C. One page of types plus sample JSON for `Subject`, `ContentItem`, `SubjectAccess`, `Order`, and `Dashboard` is enough to stop 26 screens being built on guesses.

---

## 6. Milestone order

### 6.1 Mapping to `app-design.md` §10

| §10 | Phase A | Phase B | Phase C |
|---|---|---|---|
| M0 Foundations | A1–A15 | — | — |
| M1 auth | A7 | B1 | C1 |
| M2 catalog | A8–A9 | B2 | C2 |
| M3 reader | A9 | B3 | C3 + C4 |
| M4 access UX | — | **B2** | **C2** |
| M5 purchase | A9 | B4 | C5 |
| M6 home + library | A8 | B5 | C6 |
| M7 profile | A8 | B6 | C7 |
| M8 deferred | — | — | D |

### 6.2 Recommended order — and the one deviation

**Phase A** = M0, unchanged.

**Phase B:** B0 → auth → catalog → reader → purchase → home → profile.
Same feature sequence as §10. The only deviation: **M4 (access UX) is folded into catalog**, because it has no screens — it is a set of components and states consumed by `SubjectDetail` and `ContentList`. In §10 it existed to validate the paywall before building payment; in Phase B that validation happens while building the catalog screens. The intent is preserved, the milestone is not. This remains the only plan deviation and still needs explicit sign-off (§8).

**Phase C:** auth → catalog (+access) → reader PDF → reader HTML → purchase → home → profile.
Again M4 disappears: access flags arrive inside the catalog payload, and the UI already exists from B. Splitting "access" from "catalog" in C would mean two passes over the same endpoints.

**Phase D** = §9 edge cases + M8 deferred features.

### 6.3 Why not reorder further

- **Auth first** — every other screen assumes a session; it is also the smallest end-to-end slice.
- **Catalog before reader** — the reader needs a content item and an access state to render; catalog defines both.
- **Purchase before home** — home aggregates the pending order and the unlocked subjects; building it earlier means rebuilding it.
- **Profile last** — lowest risk, no dependencies, and it is the natural home for Settings/Support.
- **Reader shells early in B** — they are cheap and complete the "open content" loop, but their real risk is C. Do not mistake a reviewed shell for a working viewer.

---

## 7. Decisions — closed 2026-11-29

| # | Decision | Answer | Ref |
|---|---|---|---|
| **D-1** | **Language and direction** | **Arabic RTL from day one.** English out of v1. `I18nManager`, logical start/end, mirrored chevrons, Arabic font, per-feature `copy.ts` from B0 | `app-design.md` D9 |
| **D-2** | **Subject icons/hero art** | **Backend `iconKey` + local asset map.** No image URLs in `Subject` for v1 | D10 |
| **D-3** | **Profile content** | **Identity + menu only. No statistics.** Drop subjects unlocked, documents read, average progress, weekly goals | D11 |
| **D-4** | **Search placement** | **Both** — inline filter on `SubjectsList` and the global `Search` modal | D12 |
| **D-5** | **PDF engine** | **PDF.js inside `react-native-webview`.** One native module; Phase B reviews in Expo Go. Revisit only on a hard blocker in B3 | D13 |
| **D-6** | **V1 optional screens** | **Out:** Notifications, Downloads, Bookmarks. **OTP** only if the backend requires phone verification — confirm before B1 | D14 |

No blocking decisions remain for B0.

---

## 8. Review checklist

- [x] Image read matches what you intended (§1.1–1.2)
- [x] New conflicts in §1.3-B accepted as "doc wins"
- [x] §1.3-C decisions answered (D-1…D-6)
- [x] Phase A file list is complete and Phase A is green (§2.1)
- [ ] Phase B per-screen data is realistic enough to review
- [ ] Phase C seam is acceptable (mock constants → hooks, JSX untouched)
- [ ] Backend asks in §4.3 are realistic for the team
- [ ] Milestone deviation (M4 folded) approved — **still the only open plan deviation**
