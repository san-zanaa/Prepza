AGENTS.md --- Prepza (Prepza)
1. Project Overview
Project Name: Prepza (Prepza)
Tagline: Your Preparation, Simplified.
Project Type: Client-side educational and career productivity SaaS
platform
Target Users: Students, graduates, job seekers, and professionals in
Bangladesh.

Prepza is an all-in-one preparation platform that provides useful
educational, career, document, and productivity tools.

The primary goal is to help Bangladeshi students and job seekers access
essential tools without depending on paid APIs or unnecessary account
registration.
Core Principles
- Privacy-first architecture.
- 100% client-side processing wherever technically possible.
- No paid API keys.
- Beginner-friendly and accessible user experience.
- Fast performance and responsive design.
- Clean, maintainable, production-quality code.
- Fully functional tools --- no placeholder pages or fake
  functionality.
2. Technology Stack
Use the following technologies:
- Framework: Next.js 16
- Routing: App Router
- Language: TypeScript
- UI: React
- Styling: Tailwind CSS v4
- Icons: Lucide React (lucide-react)
- PDF Generation: jsPDF and pdf-lib
- Background Removal: @imgly/background-removal
- QR Code: qrcode.react
- Storage: Browser localStorage
- Image Processing: Native Canvas API
- Voice Recognition: Web Speech API
- Deployment: Vercel
Important Technology Rules
1. Use Next.js App Router.
2. Use TypeScript for all application components and utilities.
3. Use Tailwind CSS v4. Do not create or depend on a traditional
   tailwind.config.js.
4. Use functional React components and hooks.
5. Use Server Components by default.
6. Add "use client" only when browser APIs, React state, event
   handlers, or client-side interactions are required.
7. Use next/image for displaying images.
8. Use next/link for internal navigation.
9. Use lucide-react for icons.
10. Avoid unnecessary external dependencies.
11. Do not use paid services or API keys.
12. Prepza-Server provides the backend for signed-in Study Streak. All other tools process their data 100% client-side and work without signing in.
3. Design System
Prepza must have a premium, modern SaaS interface.

The design should feel similar in quality to Linear, Notion, and
Raycast.
Visual Direction
- Premium SaaS dashboard.
- Minimal and clean interface.
- Comfortable spacing.
- Subtle borders and shadows.
- Rounded cards and buttons.
- Consistent typography.
- Smooth but restrained animations.
- Clear visual hierarchy.
- No unnecessary gradients or decorative elements.
Color Palette
Primary Colors
- Primary: #6658E8
- Primary Hover: #5547D5
- Accent: #10B981
Light Theme
- Background: #F7F8FC
- Surface: #FFFFFF
- Border: #E7E9F0
- Primary Text: #171B2D
- Muted Text: #737B91
Dark Theme
- Background: #11131D
- Surface: #191C29
- Border: #2B3041
- Primary Text: #F4F5FA
- Muted Text: #9299AE
Typography
- English: Inter
- Bengali: Noto Sans Bengali
Use readable font sizes and appropriate line heights for both languages.
Theme Support
The application must support:
1. Light Mode
2. Dark Mode
3. High Contrast Mode
Users must be able to switch themes from the navbar.

Persist the selected theme in localStorage.
Accessibility
Support:
- Normal font size.
- Large font size.
- High contrast mode.
- Keyboard-accessible controls.
- Visible focus states.
- Appropriate labels and ARIA attributes.
- Responsive layouts.
4. Application Architecture
Use a clean and scalable folder structure.

Recommended structure:
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── photo-maker/
│   ├── pdf-studio/
│   ├── cv-builder/
│   ├── cover-page/
│   ├── career-guide/
│   ├── scam-checker/
│   ├── email-templates/
│   ├── voice-notes/
│   └── productivity-extras/
│
├── components/
│   ├── layout/
│   │   ├── DashboardLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Navbar.tsx
│   ├── dashboard/
│   ├── shared/
│   └── ui/
│
├── contexts/
│   ├── LanguageContext.tsx
│   └── AccessibilityContext.tsx
│
├── data/
│   ├── tools.ts
│   └── translations.ts
│
├── hooks/
├── lib/
│   ├── utils.ts
│   └── constants.ts
│
└── types/
You may introduce additional folders when they improve maintainability.

Do not put all application logic inside a single component.
5. Global Application Features
Every tool page must use the shared dashboard layout.
Sidebar
The sidebar should contain:
- Prepza logo and brand name.
- Dashboard navigation.
- Grouped tool navigation.
- Active navigation indicator.
- Collapsible desktop sidebar.
- Mobile navigation drawer.
- A consistent bottom section.
Navbar
The navbar should contain:
- Current page title or breadcrumb.
- Global tool search.
- Bangla/English language toggle.
- Theme selector.
- Font-size controls.
Language Support
The application must support:
- English.
- বাংলা.
Use a centralized translation system.

Do not hardcode duplicated interface text throughout components when it
should be translated.

Tool-generated content may remain user-editable.
Persistence
Use localStorage for appropriate user preferences and local progress.

Examples:
- Selected language.
- Selected theme.
- Font-size preference.
- Career roadmap progress.
- User-created local notes where applicable.
Handle localStorage safely inside client-side code.
6. Application Modules
Implement all 12 modules below.

Every module must be fully functional.
1. Dashboard
Route: /

Features:
- Welcome banner.
- Searchable tools.
- Tool categories.
- Featured tools.
- Quick statistics.
- Recent or frequently used tools where appropriate.
- Responsive tool cards.
2. BD Job Photo & Signature Maker
Route: /photo-maker

Features:
- Upload JPG, PNG, and supported image files.
- Image preview.
- Background removal using @imgly/background-removal.
- Transparent background.
- White background.
- Sky-blue background.
- Custom image cropping.
- Resize and download.
- Live dimensions and file size.
Required presets:
- Job photo: 300 × 300 px, under 100 KB.
- Signature: 300 × 80 px, under 60 KB.
- Passport-style photo: 413 × 531 px.
Validate file types and file sizes.

Do not claim an image meets a file-size requirement until the exported
file has actually been checked.
3. Smart PDF Studio
Route: /pdf-studio

Features:
- Image to A4 PDF.
- Multiple image uploads.
- Reorder images before export.
- Merge PDF files.
- Compress certificates.
- Download generated PDF.
Compression presets:
- 100 KB.
- 200 KB.
- 500 KB.
If a target size cannot be achieved, explain the limitation instead of
falsely reporting success.
4. ATS CV Builder
Route: /cv-builder

Features:
- Split-screen editor and live A4 CV preview.
- Personal information.
- Career objective.
- Education.
- Skills.
- Projects.
- Work experience.
- References.
- Sample fresher CV.
- PDF export.
Education must support:
- SSC.
- HSC.
- Honors.
- Masters.
Use a professional, ATS-friendly layout.
5. CGPA Calculator
Route: /cgpa-calculator

Features:
- Bangladesh UGC-compatible 4.00 grading scale.
- Course name.
- Course credit.
- Obtained grade.
- Semester GPA.
- Cumulative CGPA.
- Target GPA calculation.
Allow users to add and remove courses.

Keep the grading scale configurable because institutional policies may
differ.
6. Age, Score & Fee Calculators
Route: /calculators

Include:

Age Calculator
- Date of birth.
- Calculate exact years, months, and days.
- Calculate age on a selected cutoff date.
- Eligibility checks for 30 and 32-year age limits.
GPA Converter
- GPA scale conversion.
- Configurable conversion rules.
Mobile Banking Fee Calculator
- Configurable transaction amount.
- Configurable fee rates.
- Supported transaction types.
- Total fee and payable amount.
Do not present fee rates as permanently accurate. Make them configurable
and explain that providers may change their charges.
7. Assignment & Lab Report Cover Page Maker
Route: /cover-page

Features:
- Assignment cover page.
- Lab report cover page.
- Institution name.
- Student information.
- Course information.
- Teacher information.
- Submission date.
- Live preview.
- A4 PDF export.
8. Career Roadmap & Skill Guide
Route: /career-guide

Features:
- Academic background selection.
- Career target selection.
- Personalized learning roadmap.
- Six-month learning checklist.
- Skills recommendations.
- Interview questions and answers.
- Progress tracking with localStorage.
9. Job & Internship Scam Checker
Route: /scam-checker

Features:
- Job description input.
- Company information input.
- Contact information input.
- Rule-based risk analysis.
- Risk score from 0 to 100.
- Highlight suspicious indicators.
- Explain why each indicator matters.
Check for indicators such as:
- Upfront registration fees.
- WhatsApp-only recruitment.
- Personal email addresses.
- Unrealistic salary promises.
- Requests for sensitive personal information.
Important:

This tool must never claim to definitively identify or verify a scam.

Clearly explain that the result is an indicator-based risk assessment,
not a guarantee.
10. Professional Email Generator
Route: /email-templates

Templates:
- Job application.
- Internship application.
- Leave request.
- Assignment extension request.
Writing styles:
- Formal.
- Short.
- Bangla Formal.
Features:
- Editable generated email.
- Copy to clipboard.
- Open Gmail with a prepared draft where supported.
Do not invent personal information. Use editable placeholders when
information is missing.
11. Voice Notes & Transcription
Route: /voice-notes

Features:
- Browser-based speech recognition.
- Bengali transcription (bn-BD).
- English transcription (en-US).
- Editable transcript.
- Copy transcript.
- Download TXT.
- Export PDF.
Handle browser compatibility and microphone permission errors.

Clearly explain when speech recognition is unsupported.

Do not upload audio to an external service.
12. Productivity Extras
Route: /productivity-extras

Include:

Typing Speed Test
- 60-second typing test.
- WPM calculation.
- Accuracy calculation.
- Correct and incorrect character count.
- Restart functionality.
Word & Character Counter
- Word count.
- Character count.
- Sentence count.
- Uppercase conversion.
- Lowercase conversion.
- Clear text.
CV QR Code Generator
- Generate a QR code from a CV or portfolio URL.
- Preview QR code.
- Download QR code.
7. Functional Requirements
No Placeholder Functionality
Never create:
- Empty pages.
- Fake buttons.
- Non-working download buttons.
- Search interfaces that do nothing.
- Fake calculations.
- Static progress indicators presented as real progress.
- Buttons with no meaningful action.
- Sample-data buttons that do not load sample data.
If a feature is not implemented, do not present it as completed.
Load Sample Data
Where appropriate, include a clearly visible Load Sample Data
button.

Sample data must:
- Be realistic.
- Be editable.
- Demonstrate the tool's functionality.
- Be replaceable by user input.
Validation
Validate:
- Required fields.
- Numeric inputs.
- Dates.
- File types.
- File sizes.
- Empty submissions.
- Invalid URLs where applicable.
Show friendly validation messages.
Error Handling
- Handle browser API failures.
- Handle unsupported features.
- Handle invalid input.
- Handle file-processing errors.
- Avoid crashing the entire application because of one failed
  operation.
Loading States
Show appropriate loading indicators for operations that take time,
especially:
- Background removal.
- PDF processing.
- Large file operations.
8. Code Quality Rules
Follow these rules strictly:
1. Use meaningful component and variable names.
2. Keep components small and reusable.
3. Extract repeated logic into custom hooks or utility functions.
4. Use TypeScript types and interfaces.
5. Avoid any unless absolutely necessary.
6. Avoid unnecessary use of useEffect.
7. Avoid unnecessary re-renders.
8. Use useMemo and useCallback only when useful.
9. Avoid duplicated code.
10. Keep business logic separate from UI.
11. Remove unused imports and variables.
12. Use semantic HTML.
13. Keep console output clean.
14. Do not suppress TypeScript or ESLint errors just to make the build
    pass.
15. Do not use eval() for calculations.
16. Do not use unnecessary regex when simpler validation is possible.
17. Avoid installing packages for functionality already available in the
    browser or existing stack.
File Editing Rules
Before modifying an existing file:
- Read the complete file.
- Understand its existing structure.
- Check its imports and dependencies.
- Preserve working functionality.
- Make changes consistent with the current architecture.
Do not blindly replace existing files.

When creating a new component, place it in the appropriate folder.
9. Performance & Privacy
- Process files locally in the browser whenever possible.
- Do not send user documents to external servers.
- Do not store uploaded documents unnecessarily.
- Avoid unnecessary API requests.
- Dynamically import heavy libraries when appropriate.
- Avoid loading background-removal libraries until required.
- Use efficient image processing.
- Clean up object URLs when they are no longer needed.
- Handle large files carefully.
- Keep the initial dashboard bundle lightweight.
Never claim the application is fully private if a feature uses an
external service.
10. Responsive Design
All pages must work on:
- Desktop.
- Laptop.
- Tablet.
- Mobile.
Requirements:
- Collapsible desktop sidebar.
- Mobile navigation drawer.
- Responsive grids.
- No horizontal overflow.
- Readable typography.
- Touch-friendly buttons.
- Responsive forms and previews.
On smaller screens, stack split-screen layouts vertically.
11. Implementation Workflow
Implement the project in the following phases.
Phase 1 --- Foundation
- Project setup.
- Global CSS and design tokens.
- Shared dashboard layout.
- Sidebar.
- Navbar.
- Language context.
- Accessibility context.
- Dashboard homepage.
- Tool navigation and search.
Phase 2 --- Media & Documents
- Photo Maker.
- PDF Studio.
- Cover Page Maker.
Phase 3 --- Career & Calculators
- ATS CV Builder.
- CGPA Calculator.
- Age, Score & Fee Calculators.
Phase 4 --- Guidance & Productivity
- Career Roadmap.
- Scam Checker.
- Email Generator.
- Voice Notes.
- Productivity Extras.
Complete and test each phase before moving to the next.
12. Testing & Build Requirements
Before considering a feature complete:
- Test its primary workflow.
- Test invalid inputs.
- Test empty states.
- Test loading and error states.
- Test responsive layouts.
- Test light and dark themes.
- Test Bangla and English where applicable.
- Check browser compatibility for browser APIs.
Before finishing a development task, run:
npm run lint
npm run build
Fix all errors caused by your changes.

Do not claim that the build passed unless you actually ran it and
confirmed success.
13. Git & Documentation
Maintain a clean Git history.

Use meaningful commit messages, for example:
feat: add dashboard layout
feat: implement photo maker
feat: add PDF merge functionality
feat: implement CGPA calculator
fix: resolve dark mode styling
fix: improve mobile sidebar
refactor: extract reusable form components
Keep the README updated with:
- Project overview.
- Main features.
- Technology stack.
- Installation instructions.
- Development commands.
- Project structure.
- Deployment instructions.
- Privacy information.
- Known browser limitations.
14. AI Coding Agent Instructions
When working on this project:
1. First inspect the existing project structure.
2. Read this AGENTS.md file before making changes.
3. Check package.json and installed dependencies.
4. Understand existing components and contexts.
5. Do not recreate existing functionality unnecessarily.
6. Follow the established design system.
7. Do not change the technology stack without permission.
8. Do not remove existing working features.
9. Do not implement multiple unrelated modules in one uncontrolled
   change.
10. Work phase by phase.
11. Explain important changes in beginner-friendly language.
12. Provide complete code when asked, not incomplete snippets.
13. Mention every file created or modified.
14. Mention any new package that must be installed.
15. Explain how to test the implementation.
16. Report any remaining limitations honestly.
Before Every Task
Follow this sequence:
1. Inspect the project.
2. Understand the requested feature.
3. Identify affected files.
4. Plan the implementation.
5. Implement the feature.
6. Check TypeScript and lint errors.
7. Test the functionality.
8. Run the production build when appropriate.
9. Summarize the changes.
Important Final Rule
The final result must be a polished, functional, accessible, and
production-ready application.

Prioritize correctness, usability, privacy, and maintainability over
unnecessary visual complexity or excessive code.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
