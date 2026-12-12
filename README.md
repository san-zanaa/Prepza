# Prepza

**Your Preparation, Simplified.**

Prepza is a privacy-first educational and career productivity platform for
students, graduates, and job seekers in Bangladesh. It brings exam prep,
documents, calculators, career guidance, and everyday productivity tools into
one clean dashboard — processed locally in the browser wherever possible.

> **Project status:** Phase 1 (foundation) is complete — authentication,
> dashboard shell, English interface, and theming. Phase 2 includes the
> Photo & Signature Maker and the Assignment & Lab Report Cover Page Maker.

## Main features

- **Authentication** — Better Auth with email and password, plus optional
  Google sign-in through Prepza-Server.
- **My Profile** (`/profile`) — keep personal details, a profile photo, and
  uploaded files in a browser-only vault scoped to the signed-in account. These
  profile items do not upload or sync between devices.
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
- **English interface** ? English labels and navigation across the site.
- **Accessibility** — Light, Dark, and High-contrast themes; Normal/Large
  text sizes; keyboard-accessible controls; visible focus states; skip link.
  Preferences persist in `localStorage` and apply before hydration (no flash).
- **Photo & Signature Maker** — upload, custom crop, rotate, background removal,
  and preset-based export (job photo, signature, passport) with measured file
  sizes. Select Signature to upload an image or draw with a mouse, stylus, or
  finger, then download a 300 × 80 px signature under 60 KB.
- **Image Tools** (`/image-tools`) — 18 tools for editing, resizing,
  format conversion, PDF and ZIP export, passport photos, signatures, image
  details, and colors. Image files stay in browser memory.

- **Assignment & Lab Report Cover Page Maker** (`/cover-page`) — edit academic
  details in English or Bangla, add an optional PNG or JPEG logo, and choose
  from 20 layouts in a visual gallery with a live A4 preview and PDF
  download. Assignment covers and lab reports each have ten dedicated designs.
- **ATS CV Builder** (`/cv-builder`) — split-screen editor with
  Bangladesh-specific education levels, three single-column templates, a
  fictional fresher sample, multi-page A4 preview, and selectable PDF text.
  Signed-in users can create, edit, duplicate, and delete private CVs.
- **Career Roadmap & Skill Guide** (`/career-guide`) — an assessment
  builds a six-month plan with 24 weekly checklists, skill recommendations,
  learning resources, and interview practice. Includes 15 dedicated curricula
  and starting plans for additional and custom career goals.
- **Professional Email Generator** (`/email-templates`) — drafts job and
  internship applications, leave requests, and assignment extensions in
  Formal, Short, or Bangla Formal style. Edit the subject and body, copy them,
  or open a prefilled Gmail compose tab.
- **Typing Speed Test** (`/typing-speed-test`) — a 60-second typing test
  with nine English passages, character-level feedback, speed, and accuracy.
- **Planned tools**
  - `/pdf-studio` - Smart PDF Studio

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
| Fonts      | Self-hosted Inter and Noto Sans Bengali (`app/fonts.css`, `/public/fonts`) — no runtime request to Google Fonts |
| Deployment | Vercel (or any Node host)                  |

## Google sign-in setup

Run Prepza-Server on port 5000 and this app on port 3000. Copy
`.env.example` to `.env` in this app if you need to configure the API
upstream.

| Environment | This app | Prepza-Server | Google Cloud authorized redirect URI |
| --- | --- | --- | --- |
| Local | `PREPZA_API_URL=http://localhost:5000` | `BETTER_AUTH_URL=http://localhost:3000` and `FRONTEND_URL=http://localhost:3000` | `http://localhost:3000/api/auth/callback/google` |
| Production | `PREPZA_API_URL=https://your-api.example.com` | `BETTER_AUTH_URL=https://your-app.example.com` and `FRONTEND_URL=https://your-app.example.com` | `https://your-app.example.com/api/auth/callback/google` |

Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on Prepza-Server.
Use a Google OAuth client of type **Web application** and register the full
callback URL for each environment. Restart both services after changing local
settings. Redeploy the affected services after changing production settings.

Open `/api/auth/get-session` on the frontend to check that the auth API is
reachable. A signed-out request returns `null`. Then open `/sign-in`,
choose **Continue with Google**, and check that you return to Prepza signed in.
If the Google app is in Testing, use an account listed as a test user.

