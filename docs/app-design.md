# Customer App — Screen & Navigation Design

> Status: **design phase, pre-code**. This document describes *what* exists and *how it connects*.
> It follows `global roles.md` (hybrid feature architecture).
>
> **Locked decisions:** 2026-11-28, extended 2026-11-29 (see §2). Remaining non-blocking questions in §11.

---

## 1. Scope

**In scope**

- Student-facing app: browse Year → Semester → Subject → Content.
- Content types: **Emergency Plans (PDF)**, **Summaries (PDF)**, **Past Exam Questions (MCQ, server-rendered HTML)**, **Question Bank (MCQ, server-rendered HTML)**.
- Arabic (RTL) interface from day one (D9).
- Partial locking per subject, configured by admin.
- Manual ChamCash payment: QR / account number → user transfers → submits transaction number → pending.
- Access state after admin approval (approval UI lives in the Admin app, out of scope).

**Out of scope**

- Admin screens, order approval, content upload, free-rule configuration.
- Payment gateway / automatic verification.
- Push infrastructure (designed for, not built in v1).
- Quiz logic, answer checking, scoring, and attempt history — owned and rendered by the backend HTML (D8).

---

## 2. Decisions

Locked with the product owner. These drive the screen list below.

| # | Decision | Consequence |
|---|---|---|
| **D1** | **Question Bank is interactive MCQ** — options, answer checking, explanations, scores | Rendered as backend HTML in a WebView; the app implements no quiz logic (D8) |
| **D2** | **Login required** — no guest browsing | Single auth guard; unauthenticated launch lands on Welcome |
| **D3** | **Offline downloads are phase 2** — v1 streams from signed URLs | No Downloads screen in v1; `PdfViewer` handles network failure only |
| **D4** | **Unlock is permanent per subject** | No expiry badges, renewals, or "expires in N days" UI |
| **D5** | **React Navigation**, not expo-router | `navigation/` owns `RootNavigator`/`AuthStack`/`MainTabs`; `package.json` `main` moves off `expo-router/entry` and `expo-router` is removed |
| **D6** | **Phone + password** login | Login/Register/Reset all keyed on phone; email is an optional profile field |
| **D7** | **No lectures.** PDF content is **Emergency Plans** and **Summaries**; **Past Exam Questions are MCQ** | `catalog` lists four section types; Past Exams and Question Bank are HTML items opened in `reader` |
| **D8** | **MCQ content is server-rendered HTML, not a client engine.** The backend owns questions, options, checking, explanations, scoring and grouping; the app renders the HTML in a WebView and tracks nothing | `features/practice` is removed; `reader` gains `HtmlViewer`; no `PracticeSession`/`PracticeResult`, no attempts, no best scores; banks use the same signed-URL + `403` model as PDFs |
| **D9** | **Arabic (RTL) from day one.** English is out of scope for v1 | `I18nManager`, logical start/end properties, mirrored chevrons, Arabic font, and per-feature `copy.ts` from the first Phase B component. No retrofit |
| **D10** | **Subject icon comes from the backend as `iconKey`** + a local asset map | `Subject` carries `iconKey`, not an image URL. Unknown keys fall back to a neutral icon |
| **D11** | **Profile is identity + menu only. No statistics.** | No "subjects unlocked", "documents read", "average progress", weekly goals, streaks, or any invented aggregate. D8 already removed tracking |
| **D12** | **Search is both** — an inline filter on `SubjectsList` and the global `Search` modal | Matches §5.3; no separate search screen |
| **D13** | **PDF engine is PDF.js inside `react-native-webview`** | One native module instead of two; Phase B reviews in Expo Go. Revisit only if B3 hits a hard blocker |
| **D14** | **Optional screens are out of v1** — Notifications, Downloads, Bookmarks | OTP only if the backend requires phone verification; confirm before B1 |
| **D15** | **Design system locked at B0** — light-only navy/lavender palette, IBM Plex Sans Arabic, one component kit, React Query + typed fetch client | Screens consume tokens/components only: no raw hex, no inline Arabic, no per-screen fonts. Enforced from the first Phase B screen |
| **D16** | **Mock data is development-only and isolated** — one `data/mock.ts` per feature, removed when that feature's endpoints land | Phase B keeps realistic data for review; no mock may leak outside its feature folder, and no screen mixes mock and API |

Still assumed — confirm when relevant, none block the build:

| # | Assumption | Impact if wrong |
|---|---|---|
| A1 | Registration is open (no invite code) | Adds an invite screen |
| A2 | Price is set per subject by admin; currency from backend (assumed ETB) | Price formatting, offer screen |
| A3 | PDFs and HTML banks are served from signed, expiring URLs | Content protection model |
| A4 | Access flags are computed server-side | If client-side, locking is cosmetic and bypassable |
| A5 | One open order per subject at a time | Duplicate-order handling |

---

## 3. Domain & access model

### 3.1 Core entities

| Entity | Owned by | Notes |
|---|---|---|
| `User` | `auth` | id, name, phone, email?, createdAt |
| `Year` | `catalog` | e.g. "Year 1" — ordered |
| `Semester` | `catalog` | belongs to a year |
| `Subject` | `catalog` | code, title, credits, description, price, access status |
| `ContentItem` | `catalog` | one row for any content: `type` (`emergency_plan`/`summary`/`past_exam`/`question_bank`), title, `isAccessible`, `lockReason?`; PDFs add `pageCount`, past exams add `examYear`/`examSession` |
| `SubjectAccess` | `purchase` + `catalog` | status, free rule, order reference |
| `Order` | `purchase` | subject, amount, transaction number, status, timeline |
| `Progress` | `reader` | PDF only: contentId, lastPage, updatedAt |

There is **no `PracticeBank` entity**. An HTML bank is a `ContentItem` like any other; the app only needs its `{ id, kind, title, isAccessible, lockReason? }`. Questions, options, answers, explanations and scores never cross the API boundary into the app.

### 3.2 Access status (the pivot of the whole app)

Every subject returns one of five states. The client **never** infers access — it renders what the API says.

| Status | Meaning | UI treatment |
|---|---|---|
| `free` | Everything in the subject is free | No lock UI at all |
| `partial` | Free rule applies (e.g. first 3 documents + all summaries) | Free items normal; locked items show lock + unlock CTA |
| `locked` | Nothing accessible | Subject detail shows preview + full unlock CTA |
| `pending` | Order submitted, awaiting admin | **No unlock CTA** — "Payment under review" + order link |
| `unlocked` | Full access granted | All items open; "Unlocked" badge |

Illustrative shape (not final types):

```
SubjectAccess {
  status: 'free' | 'partial' | 'locked' | 'pending' | 'unlocked'
  description: string        // human-readable, server-authored, localizable
  freeDocuments: number      // structured, for badges ("3 free")
  includesSummaries: boolean
  price: number              // minor units
  currency: string
  order?: { id, code, status }
}
ContentItem {
  id
  type: 'emergency_plan' | 'summary' | 'past_exam' | 'question_bank'
  title
  index?          // PDFs and past exams
  pageCount?      // PDFs only
  examYear?       // past_exam only
  examSession?    // past_exam only
  isAccessible: boolean
  lockReason?: 'paid' | 'not_enrolled' | 'revoked'
}
```

**Rule:** `isAccessible` is authoritative per item, because admin rules can be more granular than the summary counts. The `freeDocuments`/`includesSummaries` fields exist only to *describe* the rule, never to compute it.

**Enforcement:** content endpoints return a short-lived signed URL only when access is granted; otherwise `403`. The same contract covers PDFs and HTML banks. The viewer treats `403` as "locked → upsell", not as a crash. This matters because a paywall that exists only in the UI is not a paywall.

### 3.3 Order lifecycle

```
(no order)
   │ user taps Unlock → order created as `awaiting_payment`
   ▼
awaiting_payment ──submit tx──▶ pending_review ──admin──▶ approved ──▶ access = unlocked
   │                                │
   │ abandoned                      └──▶ rejected ──retry──▶ pending_review
   ▼
 expired / cancelled
```

Recommendation: **create the order when the user reaches the payment screen**, not when they submit the transaction number. The order code becomes the transfer reference the user types into ChamCash, and it gives us a real reference to match against a bank statement. Trade-off: abandoned `awaiting_payment` orders need expiry (e.g. 24h) — cheap, and it prevents two open orders for one subject (A5).

---

## 4. Navigation architecture

### 4.1 Shape

One root stack. Tabs for the four top-level destinations. Everything "deep" is pushed **above** the tabs so the tab bar disappears while reading or paying — which is the correct feel for both activities.

```
RootNavigator (native stack, headerShown: false)
│
├── [no session] AuthStack (stack)
│     Welcome ──▶ Login ◀──▶ Register
│                    └──▶ ForgotPassword ──▶ ResetPassword
│
└── [session] MainTabs (bottom tabs)
      ├── Home      → HomeStack:    Home
      ├── Browse    → BrowseStack:  Years ──▶ Semesters ──▶ SubjectsList
      ├── Orders    → OrdersStack:  Orders
      └── Profile   → ProfileStack: Profile

    Root-level screens (pushed over tabs, tab bar hidden):
      SubjectDetail ──▶ ContentList ──▶ PdfViewer | HtmlViewer
      SubjectDetail ──▶ HtmlViewer              (Question Bank — one per subject)
      Search                          (modal)
      UnlockSubject ──▶ PaymentInstructions ──▶ SubmitTransaction ──▶ OrderSubmitted
      OrderDetail
      MySubjects · Downloads · Bookmarks
      EditProfile · ChangePassword · Settings · Support
```

All four content sections now go through `ContentList` except the Question Bank, which is a single item per subject and opens `HtmlViewer` directly:

| Section | Path |
|---|---|
| Emergency Plans (PDF) | SubjectDetail → ContentList → PdfViewer |
| Summaries (PDF) | SubjectDetail → ContentList → PdfViewer |
| Past Exams (HTML) | SubjectDetail → ContentList → HtmlViewer |
| Question Bank (HTML) | SubjectDetail → HtmlViewer |

`ContentList` is generic: it renders a list of `ContentItem`s and does not care which type it is showing. The viewer dispatches on `type`.

### 4.2 Why this shape

- **One registration per screen.** `SubjectDetail` is reachable from Home, Browse, My Subjects and Orders. If each tab owned its own copy, we'd register it four times and get four different back-stack behaviours.
- **Tab bar hidden during reading/payment.** Reading is a focused mode; payment is a commitment mode. Neither should be one accidental tab tap away from being abandoned.
- **Back always returns to the origin tab.** Root stack sits above the tab navigator, so popping restores whichever tab the user came from.
- **Modals only where interruption is expected.** `Search` and the payment group are modal; the catalog drill-down is a push (users expect to go back up the hierarchy).

### 4.3 Deep links (needed for order status and password reset)

| Link | Opens |
|---|---|
| `psyapp://subject/:subjectId` | SubjectDetail |
| `psyapp://order/:orderId` | OrderDetail (auth required) |
| `psyapp://reset?token=...` | ResetPassword |

Order links matter: admin approval happens elsewhere, so the fastest path back into the app is a link in a message, even before push notifications exist. There is deliberately no deep link into a content viewer — a shared link would hand out a signed URL.

### 4.4 Param rule

Navigation params carry **IDs and primitives only** — never whole objects. A screen fetches what it needs. This keeps features decoupled (a `purchase` screen never receives a `catalog` object) and guarantees fresh access state. Exception: pass `title` for an instant header while the body loads.

---

## 5. Screens by feature

### 5.1 `features/auth`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **Welcome** | Brand, one-line value prop, "Get started" / "I have an account" | App launch with no session; after logout | → Login, → Register |
| **Login** | Phone + password, show/hide password, inline errors | Welcome, Register, ResetPassword success, session expiry | → Home (success); → ForgotPassword; → Register |
| **Register** | Name, phone, password (+ optional email), terms consent | Welcome, Login | → Home (or Verify, if required); → Login |
| **ForgotPassword** | Enter phone → request reset code/link; sent-confirmation state | Login | → ResetPassword; back to Login |
| **ResetPassword** | New password + confirm, via code or deep link token | ForgotPassword, `psyapp://reset` | → Login (with success notice) |
| *VerifyOtp* | *(only if backend requires phone verification — confirm before B1, D14)* 6-digit code, resend timer | Register | → Home |

States to design: loading (button spinner, inputs locked), field errors, wrong credentials, network failure, rate-limited.

### 5.2 `features/home`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **Home** | Dashboard: greeting, **pending-order banner**, "Continue studying" card, My Subjects row, Browse shortcut, featured/new subjects | Home tab; app resume | → SubjectDetail, → PdfViewer (resume), → OrderDetail, → MySubjects (in `library`), → Notifications |
| **Notifications** *(optional — out of v1, D14)* | In-app list: order approved/rejected, new content | Bell icon on Home | → OrderDetail, → SubjectDetail |

Design notes:

- The dashboard is an **aggregate endpoint** (`GET /me/dashboard`), not a composition of other features' queries. This is what lets `home` exist without importing `catalog` or `purchase`.
- Priority order on screen: pending order → continue reading → my subjects → browse. A student with a pending payment should never have to hunt for its status.
- First-run empty state: no subjects yet → single Browse CTA, no dead dashboard.

### 5.3 `features/catalog`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **Years** | List academic years (ordered, with subject counts) | Browse tab | → Semesters |
| **Semesters** | Semesters for the chosen year | Years | → SubjectsList; back |
| **SubjectsList** | Subjects for year+semester: code, title, credits, **lock/price badge**, search + filter | Semesters, Search | → SubjectDetail; back |
| **SubjectDetail** | The pivot screen — see below | SubjectsList, Home, MySubjects, Search, OrderDetail | → ContentList, → HtmlViewer (Question Bank), → UnlockSubject, → PdfViewer (resume) |
| **ContentList** | Items of one content section (**Emergency Plans**, **Summaries**, or **Past Exams**): title, metadata, free/locked, PDF progress | SubjectDetail | → PdfViewer or HtmlViewer (by item type); → UnlockSubject (locked tap); back |
| **Search** *(modal)* | Search subjects by title/code; recent searches; results with lock badges | Header icon (Home, Browse) | → SubjectDetail; dismiss |

**SubjectDetail layout** (most important screen in the app):

1. Header: title, code, semester, credits.
2. Access banner — one of: "Free: first 3 documents + all summaries" / "Unlocked" / "Payment under review · Order #ABC123".
3. Progress summary ("18 of 20 documents read") — PDF sections only; HTML banks have no progress.
4. Four section rows with counts and lock state:
   `Emergency Plans 12 · 3 free` · `Summaries 8 · free` · `Past Exams 5 · locked` · `Question Bank · locked`
5. Primary CTA: "Unlock this subject — ETB 250" (hidden when `pending`/`unlocked`).
6. Secondary CTA: "Continue: Emergency Plan 4" (when progress exists).

Tap behaviour differs only by destination, not by concept:

- **Emergency Plans / Summaries** → `ContentList` → `PdfViewer`.
- **Past Exams** → `ContentList` (one row per exam year/session) → `HtmlViewer`.
- **Question Bank** → `HtmlViewer` directly; there is exactly one per subject, so a list screen would be a screen with one row.

All four rows show the same lock badge and open the same upsell sheet, so the user sees one lock concept.

**Rule: a locked tap is never a dead end.** Tapping any locked row or item opens an upsell sheet showing what's inside that section + the unlock CTA. Users who hit a wall and get no explanation leave.

### 5.4 `features/reader` (PdfViewer + HtmlViewer — D8)

One viewer feature, two renderers. Both are reached through a single registered route (`ContentViewer`) that dispatches on the item's `type`: PDF types render `PdfViewer`, HTML types render `HtmlViewer`.

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **PdfViewer** | Render a PDF from a signed URL: page nav, zoom, jump-to-page, save progress on page change/background, resume prompt | ContentList, SubjectDetail (resume), Home (continue), Downloads | back (saves progress); → next/prev item; → UnlockSubject on `403` |
| **HtmlViewer** | Render a self-contained HTML bank in a WebView. No quiz logic, no scoring, no attempt state — the document owns all of it | ContentList (Past Exams), SubjectDetail (Question Bank), Bookmarks | back; → UnlockSubject on `403` |

Design notes:

- Own feature, not part of `catalog`, because Home and Downloads also open content. (Otherwise `catalog` would be imported by `home` — forbidden.)
- **`HtmlViewer` is deliberately dumb.** It fetches a URL and renders it. It does not know question counts, answers, or scores, and it never persists quiz state. That is the point of D8: the backend can change quiz behaviour without an app release.
- The app needs only `{ id, kind, title, isAccessible, lockReason? }` for an HTML bank. Everything else lives inside the document.
- **PDF rendering is PDF.js inside the same WebView** (D13). One native module, Expo Go review, no `react-native-pdf`/blob-util pair. The PDF.js shell is ours; only the bank document in §5.4.1 is treated as untrusted content.
- PDF-only: progress is saved throttled (on page settle, not per scroll) and on app background. HTML banks have no progress and no "continue".
- Both renderers share the same access contract: signed, short-lived URL; `403` → locked → upsell. The URL is the only credential — no user token is appended.
- A signed URL that expires mid-quiz would lose in-progress answers, because the app tracks no state. Issue bank URLs with a TTL longer than a realistic session; on expiry show "Reopen bank" rather than silently reloading.
- Handles the non-obvious PDF states: loading (skeleton + page 1 fast), **signed URL expired mid-read** (silent re-fetch, resume at the same page), **access revoked** (clear local copy, show lock), **corrupt/large file** (retry + report).

#### 5.4.1 HTML banks are untrusted (D8)

The HTML is third-party content rendered in a WebView. The app must not trust it, even though it comes from our own backend — a compromised bank, a redirect, or an injected script would otherwise run with the app's privileges.

These rules apply to the **bank document**. The PDF viewer is our own PDF.js shell; it loads only signed PDF URLs from the content origin and is not treated as untrusted third-party markup.

- **Origin whitelist.** Only the backend's content origin may load or navigate. Enforce with `originWhitelist` **and** an `onShouldStartLoadWithRequest` guard; the whitelist alone is not a navigation policy.
- **External navigation is blocked.** Anything outside the whitelist is cancelled in the WebView. `http`/`https` targets open in the OS browser via `Linking.openURL`; every other scheme (`file:`, `intent:`, custom schemes) is ignored.
- **New windows are intercepted.** `target="_blank"`, `window.open`, and `setSupportMultipleWindows` are handled by the same rule — never a second WebView the app doesn't control.
- **File access off.** `allowFileAccess`, `allowFileAccessFromFileURLs`, `allowUniversalAccessFromFileURLs` all false. No `file://` reads.
- **No JS bridge.** No `injectedJavaScript`, no `postMessage` channel, no `onMessage` handler that executes commands. The bank is self-contained, so there is nothing to bridge — the strongest control is that the app has no API for it to call.
- **No tokens injected.** The signed URL is the only credential. Never append the user's token or identity to the URL or the WebView.
- **JS stays on** (the quiz needs it), which is exactly why everything above must be locked down. `javaScriptCanOpenWindowsAutomatically` false; `mixedContentMode="never"` on Android.
- **No persistence assumed.** If the HTML uses `localStorage`, it is per-origin and survives between banks — do not rely on it, and clear WebView data on logout.
- **Back is app-controlled.** Disable the WebView's own back/forward gesture so the hardware back button always pops the screen.

### 5.5 `features/purchase`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **UnlockSubject** | Offer: subject, price, exactly what's included, free-rule summary, one-time-payment note | SubjectDetail CTA, locked-content upsell, OrderDetail (retry) | → PaymentInstructions; back |
| **PaymentInstructions** | QR code (tap to enlarge), account number + copy, exact amount, **order reference**, 3 numbered steps, "send exact amount" warning | UnlockSubject | → SubmitTransaction; back |
| **SubmitTransaction** | Transaction number input (+ optional payer name/phone), format validation, duplicate-tx error handling, submit | PaymentInstructions | → OrderSubmitted (success); stays with field error |
| **OrderSubmitted** | Confirmation: order code, "under review", expected review window, what happens next | SubmitTransaction | → OrderDetail, → SubjectDetail, → Home |
| **Orders** | Order list with status chips (pending pinned first), pull-to-refresh | Orders tab, Profile menu | → OrderDetail |
| **OrderDetail** | Full order: subject, amount, tx number, **status timeline**, rejection reason, actions | Orders, OrderSubmitted, Home banner, `psyapp://order/:id` | → SubmitTransaction (retry); → SubjectDetail (if approved); back |

Design notes:

- **`pending` must suppress the unlock CTA everywhere.** Otherwise users pay twice for the same subject.
- Payment details (QR image URL, account number, account name, instructions) come from `GET /payment-config` — admin-editable, never hardcoded.
- OrderDetail needs an explicit **"Refresh status"** action plus auto-refetch on screen focus. Approval happens outside the app; the user's next question is always "is it done yet?".
- Rejection must carry a reason and a one-tap path to resubmit.
- Copy-to-clipboard on account number and amount is not optional in a manual-transfer flow.

### 5.6 `features/library`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **MySubjects** | Accessible subjects, progress, sorted by recent activity | Home, Profile | → SubjectDetail |
| **Downloads** *(phase 2 — out of v1, D14)* | Offline files, size, delete, storage warning | Profile, Settings | → PdfViewer (offline); back |
| **Bookmarks** *(optional — out of v1, D14)* | Saved content items | Profile | → PdfViewer / HtmlViewer |

### 5.7 `features/profile`

| Screen | Purpose | Entry | Exit |
|---|---|---|---|
| **Profile** | Identity (name, phone), menu: My Orders, My Subjects, Settings, Support, Logout. **No statistics** (D11) | Profile tab | → all of the above |
| **EditProfile** | Name, email; phone read-only (it's the login) | Profile | back (save) |
| **ChangePassword** | Current + new + confirm | Profile, Settings | back (success toast) |
| **Settings** | Language, notification toggles, theme (when palette lands), clear cache | Profile | back |
| **Support** | Contact (phone/Telegram), FAQ, terms, privacy, app version | Profile, OrderDetail ("problem with payment") | back; external links |

Logout is an `Alert` confirmation, not a screen. On logout: clear query cache, secure storage, WebView data, and any user-scoped downloads.

### 5.8 Screen count

| Group | Required (v1) | Optional / later |
|---|---|---|
| auth | 5 | 1 (OTP) |
| home | 1 | 1 (notifications) |
| catalog | 6 | — |
| reader | 2 | — |
| purchase | 6 | — |
| library | 1 | 2 (downloads, bookmarks) |
| profile | 5 | — |
| **Total** | **26** | **4** |

The four optional screens are **out of v1** (D14). OTP is added only if the backend requires phone verification before B1; the other three are deferred with D3/D14.

---

## 6. Feature folders (hybrid structure)

```
src/features/
├── auth/            Welcome, Login, Register, ForgotPassword, ResetPassword
├── home/            Home (+ Notifications)
├── catalog/         Years, Semesters, SubjectsList, SubjectDetail, ContentList, Search
├── reader/          ContentViewer (PdfViewer | HtmlViewer), progress reporting
├── purchase/        UnlockSubject, PaymentInstructions, SubmitTransaction,
│                    OrderSubmitted, Orders, OrderDetail
├── library/         MySubjects, Downloads, Bookmarks
└── profile/         Profile, EditProfile, ChangePassword, Settings, Support
```

Each folder follows the anatomy in `global roles.md`: `api/ components/ hooks/ screens/ store/ types.ts index.ts`. Only `screens` + selected hooks are exported from the barrel; everything else stays private.

**Boundary checks this design must pass**

| Temptation | Correct answer |
|---|---|
| `purchase` shows the subject title/price | Pass `subjectId`; `purchase` fetches `GET /subjects/:id/offer` |
| `home` renders "my subjects" from catalog queries | `home` owns `GET /me/dashboard` |
| `reader` is imported by `catalog` and `home` | Both **navigate** to the `ContentViewer` route; no import |
| `catalog` renders quiz UI or checks answers | It renders a lock badge and navigates; the HTML owns the quiz |
| `reader` parses or inspects the HTML bank | It only loads the URL and renders it |
| `catalog` computes "is this locked?" | It reads `isAccessible` from the API |
| `profile` links to Orders | Navigates to the Orders tab / route; no import |

---

## 7. Shared layer

| Area | Contents |
|---|---|
| `shared/api` | fetch client, auth + refresh hooks, error normalization, query client |
| `shared/theme` | colors, typography (IBM Plex Sans Arabic), spacing, radii, shadows — palette resolved at B0 |
| `shared/components` | `Button`, `Input`, `Text`, `Card`, `Chip`, `StatusBadge`, `LockBadge`, `LockOverlay`, `BottomSheet`, `EmptyState`, `ErrorState`, `Skeleton`, `Screen`, `ListRow`, `ProgressBar`, `CopyField`, `PriceTag` |
| `shared/copy` | shared Arabic strings + navigation titles; feature copy lives in `features/<x>/copy.ts` |
| `shared/hooks` | `useDebounce`, `useRefreshOnFocus`, `useAppState`, `useCopyToClipboard` |
| `shared/utils` | `formatPrice`, `formatDate`, `formatRelativeTime`, validators (phone, password, transaction number) |
| `shared/config` | env (API URL), content origin whitelist, app constants, feature flags |
| `shared/types` | `Subject`, `ContentItem` (PDF + HTML), `ContentType`, `SubjectAccess`, `OrderStatus`, `Paginated<T>` — these cross 3+ features, so they live here |
| `shared/store` | session store (token + user), theme preference |

**`shared` must stay domain-agnostic.** `SubjectAccess` is borderline but justified: `catalog`, `purchase`, `home`, `library` and `reader` all read it. `Order` stays in `purchase`. Nothing in `shared` models a quiz attempt, question, answer, or score — those do not exist in the client.

---

## 8. Backend contracts implied by these screens

| Screen(s) | Needs |
|---|---|
| Welcome/Login/Register/Reset | `POST /auth/login`, `/register`, `/forgot-password`, `/reset-password`, `/refresh`, `GET /me` |
| Years / Semesters / SubjectsList | `GET /years`, `GET /years/:id/semesters`, `GET /semesters/:id/subjects?search=` |
| SubjectDetail / ContentList | `GET /subjects/:id` (access + four section counts, including the single Question Bank), `GET /subjects/:id/contents?type=…&page=` (`type` = `emergency_plan`, `summary`, or `past_exam`) |
| PdfViewer | `GET /documents/:id/url` → `{ url, expiresAt }` or `403`; `POST /me/progress` |
| HtmlViewer | `GET /banks/:id/html-url` → `{ url, expiresAt }` or `403` |
| UnlockSubject | `GET /subjects/:id/offer` (price, currency, included benefits, free rule) |
| PaymentInstructions | `GET /payment-config`, `POST /orders` → `{ id, code, status: awaiting_payment }` |
| SubmitTransaction | `PATCH /orders/:id` `{ transactionNumber, payerName? }` → `pending_review` |
| Orders / OrderDetail | `GET /orders`, `GET /orders/:id` (timeline, rejection reason) |
| Home | `GET /me/dashboard` (pending order, continue reading, my subjects, featured) |

Both viewer endpoints return the **same shape** (`url`, `expiresAt`, `403` when locked), which is what lets one route dispatch on `type` with no special cases.

Two non-obvious backend requirements: **signed, expiring content URLs** (otherwise links get shared) and **idempotent transaction submission** (a user double-tapping "submit" must not create two orders).

**Security expectation for HTML banks (backend's responsibility, not the app's):** answers and explanations must never be exposed as a separate JSON payload the app can read. The HTML is the only place quiz logic and answer keys live, and it is served over a signed, short-lived URL. If the HTML embeds the key, a determined user can read it from the DOM — the mitigations are server-side per-answer checking or accepting the risk, not client-side obfuscation. The app never receives, stores, or displays an answer key.

---

## 9. Edge cases the design must absorb

| Case | Behaviour |
|---|---|
| Offline / 2G | Skeletons, cached catalog from React Query, retry buttons, offline banner — never a blank screen |
| Signed URL expires mid-session | PDF: silent re-fetch, resume same page. HTML: "Reopen bank" — in-progress answers are lost because the app tracks no state, so issue bank URLs with a TTL longer than a realistic session |
| Access approved while app open | Refetch on focus + pull-to-refresh + "Refresh status" on OrderDetail |
| Access revoked | Viewer drops local copy, shows lock state, invalidates queries |
| Duplicate transaction number | Server rejects; clear message + guidance, form stays filled |
| Order rejected | Reason shown; "Try again" returns to SubmitTransaction with order intact |
| App killed mid-payment | `awaiting_payment` order persists; Home banner "Complete your payment" |
| Already unlocked, taps unlock | CTA is not rendered; server also rejects a second order |
| Token refresh fails | Return to Login, then restore intended route |
| Price changes after order created | Order keeps the price at creation; server enforces |
| PDF too large | First page renders fast; progressive loading; size shown before opening |
| HTML bank fails to load | Error state + retry. No "open in browser" fallback — the URL is signed and would leak |
| HTML navigates outside the whitelist | Blocked in the WebView; `http(s)` targets open in the OS browser, all other schemes ignored |
| HTML opens a new window (`target="_blank"`, `window.open`) | Intercepted and routed through the same rule; never a second uncontrolled WebView |
| HTML requests `file://` or a custom scheme | Blocked at the navigation guard |
| HTML tries to call app APIs | No bridge exists, so there is nothing to call |
| WebView process crash | Error state + retry; back returns to the list |

---

## 10. Build order

Depth-first along the core loop, not breadth-first across screens. Each milestone leaves something demoable and testable.

| # | Milestone | Why here |
|---|---|---|
| **M0** | **Foundations** — theme tokens, `shared` primitives, API client + interceptors, query client, session store, route types, navigators with placeholder screens | Everything depends on it. Gets the navigation skeleton reviewable before any feature exists. |
| **M1** | **`auth`** — real login/register/refresh, root switch, logout | Gates every other screen; makes the rest testable with real sessions and deep links. |
| **M2** | **`catalog`** (read-only) — Years → Semesters → Subjects → SubjectDetail → ContentList, all content visible. Section rows show counts; tapping one routes to a placeholder until M3 | Defines the data model and proves the core browsing loop. Works without any payment logic. |
| **M3** | **`reader`** — both viewers: PDF from a signed URL + progress via PDF.js, and HTML banks in a hardened WebView | The two ways content reaches the user, and the two genuine technical risks: PDF.js integration and untrusted third-party HTML. Both are cheaper to change now than after the paywall ships. HTML is far less work than the old practice engine. |
| **M4** | **Access UX** — server-driven `isAccessible`, lock badges, upsell sheet, `pending`/`unlocked` banners. No payment yet. | Validates the paywall's feel before building the flow behind it. Admin can flip statuses in the DB to test. |
| **M5** | **`purchase`** — offer → instructions → submit → submitted → orders → detail | Needs a stable subject + access model (M2/M4). Fully testable with manual DB approval. |
| **M6** | **`home` + `library` (MySubjects)** — dashboard aggregate, continue reading, pending banner | Aggregates M2–M5. Building it earlier means rebuilding it twice. |
| **M7** | **`profile` / Settings / Support** | Low risk, low dependency; needed for store submission but never blocks the core loop. |
| **M8** | **Deferred** — offline downloads, bookmarks, global search, notifications | Each independently shippable. |

**Ordering rationale in one line:** auth → browse → read (PDF + HTML) → paywall → pay → dashboard. Every step depends only on steps before it, and the three riskiest items (PDF rendering, untrusted WebView, payment state machine) are caught early enough to change course.

**If the demo deadline is tight:** M0 (stub session) → M2 → M3 → M4 → M5. That is the full value story without profile/settings.

**Parallel track:** seed data or a mock server (json-server / MSW) from day one of M2, so the app isn't blocked on backend readiness. Mock HTML banks are just static files — the backend team can hand over one sample per type before the real API exists.

---

## 11. Remaining questions (non-blocking)

These don't change the architecture; they change copy, validation, or a component here and there. Answer whenever, or at the milestone that touches them.

| # | Question | Touches |
|---|---|---|
| Q7 | Currency: ETB only? Any price display formatting rules (e.g. "250 ETB" vs "ETB 250")? | `PriceTag`, offer screen |
| Q8 | Are free rules always "first N documents + summaries", or can admin mark **arbitrary individual files** free? | Whether `SubjectDetail` shows a rule summary or per-item badges only |
| Q9 | Are summaries **always** free, or admin-configurable per subject? | Copy on the access banner |
| Q10 | Order review SLA — what do we promise on OrderSubmitted ("within 24 hours")? | Confirmation copy, support pressure |
| Q12 | Support channel: phone, Telegram, in-app form? | Support screen |
| Q13 | Do we need terms/privacy screens for store submission? | Adds 2 static screens under `profile` |
| Q14 | How many **Emergency Plan** PDFs per subject — one, or several? | If one, `ContentList` collapses to a single-document view |
| Q15 | Are **Past Exams** grouped by exam year/session, and can one subject have several? | `ContentList` grouping and `examYear`/`examSession` metadata |

**Closed:** Q11 — Arabic RTL at launch; English and Amharic are out of scope for v1 (D9).

---

## 12. Libraries this design implies (to add later, not now)

| Need | Candidate | Note |
|---|---|---|
| Navigation | `@react-navigation/native` + native-stack + bottom-tabs | **Decided (D5).** Remove `expo-router` and change `package.json` `main` |
| Server state | `@tanstack/react-query` | Required by `global roles.md` §8 |
| HTTP | `axios` | Required by `global roles.md` |
| Secure session | `expo-secure-store` | Tokens; never AsyncStorage |
| HTML banks | `react-native-webview` | **Required (D8).** Harden per §5.4.1; it renders third-party content |
| PDF | PDF.js inside `react-native-webview` | **Decided (D13).** One native module instead of two; works in Expo Go. Revisit only on a hard blocker in B3 |
| QR display | `react-native-qrcode-svg` | Or render the admin-uploaded QR image directly |
| Clipboard | `expo-clipboard` | Account number / amount copy |
| Lists | `@shopify/flash-list` | Long content lists |
| Images | `expo-image` | Covers, QR, caching |
| i18n | Per-feature `copy.ts` (no library in v1) | Arabic-only (D9). Add i18next only if a second language is confirmed |

---

## 13. Decisions log

| Date | Decision | Section |
|---|---|---|
| 2026-11-28 | Interactive MCQ question bank | D1 |
| 2026-11-28 | Login required, no guest mode | D2 |
| 2026-11-28 | Offline downloads deferred to phase 2 | D3 |
| 2026-11-28 | Permanent per-subject unlock | D4 |
| 2026-11-28 | React Navigation over expo-router | D5 |
| 2026-11-28 | Phone + password login | D6 |
| 2026-11-29 | No lectures: Emergency Plans + Summaries are PDF; Past Exams are MCQ | D7 |
| 2026-11-29 | MCQ is server-rendered HTML in a WebView; no client quiz engine, attempts, or scores; `practice` removed, `reader` owns both viewers | D8 |
| 2026-11-29 | Arabic RTL from day one; English out of v1 | D9 |
| 2026-11-29 | Subject icons come from backend `iconKey` + local asset map | D10 |
| 2026-11-29 | Profile is identity + menu only; no statistics | D11 |
| 2026-11-29 | Search is inline on SubjectsList plus the global modal | D12 |
| 2026-11-29 | PDF engine is PDF.js inside `react-native-webview` | D13 |
| 2026-11-29 | Notifications, Downloads, Bookmarks out of v1; OTP only if required | D14 |
