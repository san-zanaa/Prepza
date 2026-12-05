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

- **Authentication** — Better Auth (email + password) with MongoDB Atlas,
  server-side route protection, sign-up/sign-in/sign-out.
- **Dashboard** — personalized greeting, global tool search, category
  browsing, quick access shortcuts, real "recently used" history (stored
  locally), and practical tips. No fake analytics or vanity stats.
- **Bilingual interface** — English and বাংলা with a centralized translation
  system (compile-time parity between languages).
- **Accessibility** — Light, Dark, and High-contrast themes; Normal/Large
  text sizes; keyboard-accessible controls; visible focus states; skip link.
  Preferences persist in `localStorage` and apply before hydration (no flash).
- **Photo & Signature Maker** — upload, custom crop, rotate, background removal,
  and preset-based export (job photo, signature, passport) with measured file
  sizes. Select Signature to upload an image or draw with a mouse, stylus, or
  finger, then download a 300 × 80 px signature under 60 KB.

- **Assignment & Lab Report Cover Page Maker** (`/cover-page`) — edit academic
  details in English or Bangla, add an optional PNG or JPEG logo, and choose
  from 20 layouts in a visual gallery with a live A4 preview and PDF
  download. Assignment covers and lab reports each have ten dedicated designs.
- **Planned tools**
  - `/pdf-studio` — Smart PDF Studio
  - `/cv-builder` — ATS CV Builder
  - `/cgpa-calculator` — CGPA Calculator (UGC 4.00 scale)
  - `/calculators` — Age, Score & Fee Calculators
  - `/career-guide` — Career Roadmap & Skill Guide
  - `/scam-checker` — Job & Internship Scam Checker
  - `/email-templates` — Professional Email Generator
  - `/voice-notes` — Voice Notes & Transcription
  - `/productivity-extras` — Typing test, word counter, CV QR generator

## Technology stack

| Layer      | Choice                                     |
| ---------- | ------------------------------------------ |
| Framework  | Next.js 16 (App Router, Turbopack)         |
| Language   | TypeScript (strict)                        |
| UI         | React 19, Tailwind CSS v4                  |
| Icons      | Lucide React                               |
| PDF export | pdf-lib and Canvas                         |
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

Create a `.env` file in the project root:

```bash
BETTER_AUTH_SECRET=<random-secret>        # npx @better-auth/cli secret
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URL=mongodb+srv://<user>:<pass>@<cluster>/<db>
```

> Never commit `.env`. All three variables are required — Better Auth reads
> the first two automatically, and `lib/auth.ts` fails fast with a clear
> message if `MONGODB_URL` is missing.

## Development commands

```bash
npm run dev        # start dev server (http://localhost:3000)
npm run build      # production build
npm run start      # serve the production build
npm run lint       # ESLint (includes react-hooks rules)
npm run typecheck  # tsc --noEmit
npm run format     # Prettier (sorts Tailwind classes too)
```

## Project structure

```
app/
├── (auth)/            # sign-in, sign-up (redirects authed users home)
├── (dashboard)/       # protected routes: dashboard + 11 tool pages
├── api/auth/[...all]/ # Better Auth route handler
├── layout.tsx         # fonts, metadata, theme + preferences providers
└── globals.css        # design tokens (light/dark/high-contrast)
components/
├── auth/              # sign-in/up forms, branding
├── dashboard/         # hero, tool cards/search, recent, tips
├── layout/            # DashboardShell, Sidebar, Navbar
├── tools/             # Photo Maker, Cover Page Maker, and planned tool pages
└── ui/                # button, input, card, badge, popover-menu
contexts/              # PreferencesContext (language, text size)
data/                  # tools, navigation, translations (single sources)
lib/                   # auth, session, storage, error mapping, utils
types/                 # shared TypeScript contracts
```

## Architecture notes

- **Route protection** is server-side: `app/(dashboard)/layout.tsx` calls
  `requireSession()` (Better Auth `auth.api.getSession`), which redirects
  unauthenticated requests to `/sign-in`. There are no client-only guards.
- **Passwords and sessions** are handled entirely by Better Auth — they are
  never stored or handled by application code.
- **Preferences and recent tools** live in `localStorage` and are read via
  `useSyncExternalStore`, so they behave like the external stores they are
  (cross-tab sync, no hydration flashes).
- **Translation parity** is enforced by types: `bn` must implement every key
  of `en` or the build fails.

## Privacy

- Account credentials are stored in MongoDB (hashed by Better Auth);
  nothing else leaves the device.
- The cover page form, logo, and PDF are processed in the browser. The tool
  keeps draft information in memory until you leave or reload the page.
- "Recently used" tools and all preferences are stored only in the
  browser's `localStorage`.

## Deployment

1. Push to GitHub and import the repo in Vercel.
2. Set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (your production URL), and
   `MONGODB_URL` in the project environment variables.
3. Allow Vercel's egress IPs (or `0.0.0.0/0` for Atlas IP access list) and
   deploy.

## Known limitations

- Cover-page PDFs contain a 300 dpi image of the page. Bangla text preserves
  its shaping, and PDF text selection and search are unavailable.
- Speech recognition (planned for Voice Notes) depends on browser support
  (Chrome/Edge); unsupported browsers will show a clear message.
- Background removal downloads the on-device model from the internet on first
  use and processes the photo in the browser; an unsupported browser is not
  able to run it.
- The interface language preference is client-side only (SEO/locale routing
  is intentionally out of scope for this product).
