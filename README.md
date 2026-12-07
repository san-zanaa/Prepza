# Prepza

**Your Preparation, Simplified.**

Prepza is a privacy-first educational and career productivity platform for
students, graduates, and job seekers in Bangladesh. It brings exam prep,
documents, calculators, career guidance, and everyday productivity tools into
one clean dashboard — processed locally in the browser wherever possible.

> **Project status:** Phase 1 (foundation) is complete — authentication,
> dashboard shell, bilingual interface, and theming. Phase 2 includes the
> Photo & Signature Maker and the Assignment & Lab Report Cover Page Maker.

## Main features

- **Authentication** — Better Auth with email and password, plus optional
  Google, Apple, and GitHub sign-in through Prepza-Server.
- **Home** — personalized greeting, global tool search, category
  browsing, recent and favourite tools stored on the device, and tips.
  Home and all tool pages are available to guests.
- **Focus** (`/focus`) — a persistent study timer, daily study goal,
  20-week calendar, session history, and streak and XP tracking through
  Prepza-Server.
- **Pomodoro** — Focus offers an editable focus timer to everyone. The
  defaults are 25 minutes of focus, 5-minute short breaks, and a 15-minute
  break after four completed focus rounds. When a phase ends, the next one
  is ready to start. The countdown survives a page reload.
- **Bilingual interface** — English and বাংলা with a centralized translation
  system (compile-time parity between languages).
- **Accessibility** — Light, Dark, and High-contrast themes; Normal/Large
  text sizes; keyboard-accessible controls; visible focus states; skip link.
  Preferences persist in `localStorage` and apply before hydration (no flash).
- **Photo & Signature Maker** — upload, custom crop, rotate, background removal,
  and preset-based export (job photo, signature, passport) with measured file
  sizes. Select Signature to upload an image or draw with a mouse, stylus, or
  finger, then download a 300 × 80 px signature under 60 KB.
- **Image Tools** (`/image-tools`) — 18 bilingual tools for editing, resizing,
  format conversion, PDF and ZIP export, passport photos, signatures, image
  details, and colors. Image files stay in browser memory.

- **Assignment & Lab Report Cover Page Maker** (`/cover-page`) — edit academic
  details in English or Bangla, add an optional PNG or JPEG logo, and choose
  from 20 layouts in a visual gallery with a live A4 preview and PDF
  download. Assignment covers and lab reports each have ten dedicated designs.
- **ATS CV Builder** (`/cv-builder`) — bilingual split-screen editor with
  Bangladesh-specific education levels, three single-column templates, a
  fictional fresher sample, multi-page A4 preview, and selectable PDF text.
  Signed-in users can create, edit, duplicate, and delete private CVs.
- **Career Roadmap & Skill Guide** (`/career-guide`) — a bilingual assessment
  builds a six-month plan with 24 weekly checklists, skill recommendations,
  learning resources, and interview practice. Includes 15 dedicated curricula
  and starting plans for additional and custom career goals.
- **Professional Email Generator** (`/email-templates`) — drafts job and
  internship applications, leave requests, and assignment extensions in
  Formal, Short, or Bangla Formal style. Edit the subject and body, copy them,
  or open a prefilled Gmail compose tab.
- **Productivity Extras** (`/productivity-extras`) — a 60-second typing test
  with nine English passages and character-level feedback, plus a live English
  and Bangla word, character, and sentence counter with case conversion,
  clipboard copy, and TXT download. Both tools work in the browser.
- **Planned tools**
  - `/pdf-studio` - Smart PDF Studio
  - `/scam-checker` - Job & Internship Scam Checker
  - `/voice-notes` - Voice Notes & Transcription

## Technology stack

| Layer      | Choice                                     |
| ---------- | ------------------------------------------ |
| Framework  | Next.js 16 (App Router, Turbopack)         |
| Language   | TypeScript (strict)                        |
| UI         | React 19, Tailwind CSS v4                  |
| Icons      | Lucide React                               |
| PDF export | pdf-lib and Canvas for covers, browser print for CVs |
| Auth       | Better Auth + `@better-auth/mongo-adapter` |
| Background removal | `@imgly/background-removal` (client-side, on-device model) |
| Database   | MongoDB (Atlas)                           |
| Themes     | next-themes                                |
| Deployment | Vercel (or any Node host)                  |

## Installation

```bash
git clone <repo-url>
cd prepza
npm install
```

Run the sibling `Prepza-Server` project in a second terminal. On PowerShell:

```powershell
cd ../Prepza-Server
npm install
Copy-Item .env.example .env   # first-time setup
```

Set the server's MongoDB URI, database name, and Better Auth secret in its
`.env`, then run `npm run dev` there. For existing accounts and sessions,
use the original database and secret. The local defaults use port 5000 for
the API and port 3000 for the frontend.

In the frontend directory, run `npm run dev`. To use a different backend,
set `PREPZA_API_URL` and `NEXT_PUBLIC_API_URL` in the frontend's `.env.local`
to its HTTP(S) origin. Both default to `http://localhost:5000`.
Visit `http://localhost:3000/api/health` to check connectivity and database
health. Sign in and reload Home to verify session continuity.

The sign-in and sign-up pages support Google, Apple, and GitHub using credentials configured in
`Prepza-Server/.env`. See the backend README for callback URLs and Apple's
HTTPS requirements.

## Development commands

```bash
npm run dev        # start dev server (http://localhost:3000)
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (includes react-hooks rules)
npm run typecheck  # tsc --noEmit
npm run format     # Prettier (sorts Tailwind classes too)
```

## Verify Image Tools locally

Open `/image-tools` and search in English and Bangla. Try a transparent PNG,
a JPEG, and a WebP. Verify the exported format, dimensions, transparency, and
measured size. In the PDF tool, reorder a batch and check the downloaded
page order. In the bulk resizer, check that the ZIP contains each successful
image. For passport sheets, print at Actual Size to preserve the selected
dimensions. Check the tools at a mobile viewport and switch themes from the navbar.

## Verify Career Roadmap locally

Run `node --test tests/career-guide.test.ts` with Node 22.18+ to check
curriculum coverage, personalization, progress, and storage recovery.
Open `/career-guide`, load the sample assessment or enter a custom goal,
then generate a plan. Complete a task, mark a skill as learned, and
practice an interview question. Reload the page to verify progress and
the selected month. Under **Assessment profile**, export the plan or
try replacing it and cancel at the confirmation prompt.

## Verify Professional Email Generator locally

Run `node --test tests/email-generator.test.ts` with Node 22.18+ to test all
12 category and style combinations, validation, and Gmail URL encoding.
Open `/email-templates` to try an example, generate and edit an email, and
copy its subject or the full email. Open in Gmail to review the prefilled fields.
Clipboard access requires a compatible browser on HTTPS or localhost.
For long emails, use the copy controls and paste into your email app.
Email drafts are held in memory and disappear when the page is reloaded.

## Verify Productivity Extras locally

Run `node --test tests/productivity-extras.test.ts` with Node 22.18+.
Open `/productivity-extras`, type a mismatch and then backspace to verify
the score changes. Let the timer finish, inspect the results, then restart
with a fresh passage. In the counter, paste English and Bangla text, convert
its case, and download the TXT to check that all text and line breaks survive.
The tools keep text in memory while switching sections and clear it on reload.
Older browsers without `Intl.Segmenter` count Unicode code points instead of
graphemes, which can change character totals for joined letters and emoji.

## Verify Focus locally

Open `/focus` in a private browser window. It should load directly with the
Pomodoro timer and **Make it strict** card. Start,
pause, skip a phase, or reset the cycle. The fourth completed focus round
leads to a 15-minute break with the default settings. Select a phase, then use the pencil beside the countdown to edit its duration.
Use the pencil beside the rounds counter to change the long-break interval.
The active countdown keeps its original duration when settings change. Guest settings and timer state
stay in browser storage. Filter the browser Network panel for
`/api/v1/study` and verify there are zero requests while using the guest
timer.

1. Start Prepza-Server and Prepza, then sign in with a test account. Focus
   uses the server session to show the **Pomodoro** and **Full Time (Strict)**
   tabs with a shared goal, stats, calendar, and history. A new account
   starts with an empty history and zero XP.
2. Save Pomodoro settings and sign in on another browser to verify they
   sync. Complete a focus round and confirm it appears in history as
   **Pomodoro**. Breaks and skipped focus rounds do not appear in history.
3. Switch to Full Time and start the stopwatch with an optional subject.
   The other timer cannot start while one timer is running. Reload Focus,
   open Full Time again, then pause, resume, and finish. The session should
   appear as **Full**. Failed saves retain their original timestamps so
   retrying cannot add the same time twice.
4. Edit the daily goal in hours and save. Check the progress bar, then use
   the calendar's arrow keys to inspect the date, study time, and goal status.
   Study days follow Asia/Dhaka, including when the browser uses another
   timezone. Streaks and XP come from Prepza-Server.
5. In both modes, switch between English and Bengali and check Dark and
   High Contrast. At 375 px, the study cards stack. In Strict Mode, the
   calendar scrolls inside its own container with today visible first.

## Project structure

```
app/
├── (auth)/            # sign-in, sign-up (redirects authed users home)
├── (dashboard)/       # public Home, Focus, and 11 tool pages
├── layout.tsx         # fonts, metadata, theme + preferences providers
└── globals.css        # design tokens (light/dark/high-contrast)
components/
├── auth/              # sign-in/up forms, branding
├── dashboard/         # study tracker, tool cards/search, recent, favourites, tips
├── layout/            # DashboardShell, Sidebar, Navbar
├── tools/             # Photo Maker, Cover Page Maker, CV Builder, and planned tools
└── ui/                # button, input, card, badge, popover-menu
contexts/              # PreferencesContext (language, text size)
data/                  # tools, navigation, translations (single sources)
hooks/                 # timer and study data
lib/                   # auth, session, storage, error mapping, utils
types/                 # shared TypeScript contracts
```

## Architecture notes

- **Optional sign-in** lets guests open Home and tools directly. A session
  enables account features such as Study Streak sync. Language, theme, and
  text size are stored on the device and work for guests. Account-only pages
  can use the server-side `requireSession()` guard.
- **API routing** uses same-origin rewrites for `/api/auth/*`, `/api/v1/*`,
  and `/api/health`. The browser sends session cookies to the frontend.
- **Passwords and sessions** are handled entirely by Better Auth on Prepza-Server — they are
  never stored or handled by application code.
- **Preferences, recent tools, and favourites** live in `localStorage` and are read via
  `useSyncExternalStore`, so they behave like the external stores they are
  (cross-tab sync, no hydration flashes).
- **Translation parity** is enforced by types: `bn` must implement every key
  of `en` or the build fails.

## Privacy

- Better Auth stores account credentials in MongoDB and hashes them.
  Prepza-Server stores completed study sessions and goals for the signed-in
  account. An active timer is kept in the browser until the user finishes it.
- The cover page form, logo, and PDF are processed in the browser. The tool
  keeps draft information in memory until you leave or reload the page.
- Recent tools, favourites, and all preferences are stored only in the
  browser's `localStorage`.
- CV edits recover from a draft scoped to the signed-in account on the
  current browser. Saving sends the CV to the authenticated Prepza API.
  Exporting a PDF uses the browser's print engine locally.

- Career assessment drafts and roadmap progress are stored in this browser,
  including for signed-in users. Use **Assessment profile → Export roadmap**
  to keep a JSON copy before clearing browser data or replacing a plan.
  External resource links open the provider's site.

## Deployment

1. Deploy Prepza-Server on a Node host with access to MongoDB. Set its
   database credentials, Better Auth secret, `BETTER_AUTH_URL` (backend
   HTTPS origin), and `FRONTEND_URL` (browser-facing HTTPS origin).
2. Import the frontend repo into Vercel. Set `PREPZA_API_URL` and
   `NEXT_PUBLIC_API_URL` to the backend HTTPS origin, then deploy. Rebuild
   after changing either value.
3. For direct browser calls to the study API, use HTTPS subdomains of the
   same parent domain. Scope the session cookie to that parent domain and
   allow credentialed requests from the exact frontend origin.

## Known limitations

- Cover-page PDFs contain a 300 dpi image of the page. Bangla text preserves
  its shaping, and PDF text selection and search are unavailable.
- CV export opens the browser's print dialog. Select **Save as PDF** to
  download the selectable, A4 document. Filename suggestions and ATS
  parsing behavior depend on the browser and recruitment software.
- Speech recognition (planned for Voice Notes) depends on browser support
  (Chrome/Edge); unsupported browsers will show a clear message.
- Background removal downloads the on-device model from the internet on first
  use and processes the photo in the browser; an unsupported browser is not
  able to run it.
- The interface language preference is client-side only (SEO/locale routing
  is intentionally out of scope for this product).
- Image encoding depends on the browser. Image Tools process still images
  and Canvas exports discard original metadata. Passport JPGs use
  300 pixels per inch, and the A4 PDF sets the exact
  print size. PNG quality is lossless, and a requested file-size limit may be
  smaller than the browser can encode.
