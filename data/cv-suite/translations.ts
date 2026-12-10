/**
 * English strings for the CV & Resume Tools suite.
 * Spread into `en` / `bn` in `data/translations.ts` so the existing
 * `TranslationKey` type keeps covering every key.
 */

export const cvSuiteEn = {
  // ── Suite dashboard ───────────────────────────────────────────────
  "suite.title": "CV & Resume Tools",
  "suite.intro":
    "Create professional CVs, resumes, and career documents with ready-made templates and easy PDF export.",
  "suite.category.career": "CV & Resume",
  "suite.category.letters": "Career Letters",
  "suite.category.manage": "Document Management",
  "suite.open": "Open tool",
  "suite.back": "Back to CV & Resume tools",

  "suite.tools.cv": "CV Builder",
  "suite.tools.resume": "Resume Builder",
  "suite.tools.student": "Student CV Maker",
  "suite.tools.fresh": "Fresh Graduate CV Maker",
  "suite.tools.templates": "Resume Templates",
  "suite.tools.coverLetter": "Cover Letter Builder",
  "suite.tools.jobLetter": "Job Application Letter Maker",
  "suite.tools.resignationLetter": "Resignation Letter Maker",
  "suite.tools.referenceLetter": "Reference Letter Maker",
  "suite.tools.export": "Resume PDF Export",
  "suite.tools.manager": "My CVs",

  "suite.descs.cv":
    "Build a full curriculum vitae with education, skills, projects, experience and references.",
  "suite.descs.resume":
    "Keep one page focused on the qualifications that matter for a single target role.",
  "suite.descs.student":
    "Show education, projects and activities when you have little or no work experience.",
  "suite.descs.fresh":
    "Turn coursework, projects and internships into an entry-level CV for your first job.",
  "suite.descs.templates":
    "Compare eight professional A4 layouts and switch without losing your content.",
  "suite.descs.coverLetter":
    "Write a tailored cover letter that connects your skills to the role.",
  "suite.descs.jobLetter":
    "Prepare a formal job application letter in English or Bangla.",
  "suite.descs.resignationLetter":
    "Draft a respectful resignation letter with the correct dates and notice period.",
  "suite.descs.referenceLetter":
    "Prepare a reference letter draft for the referee to review and approve.",
  "suite.descs.export":
    "Open any saved CV and download it as a print-ready A4 PDF.",
  "suite.descs.manager":
    "Create, duplicate, rename and delete separate CVs for different roles.",

  // ── Document types ────────────────────────────────────────────────
  "cv.documentType": "Document type",
  "cv.docKind.cv": "Comprehensive CV",
  "cv.docKind.resume": "Resume",
  "cv.docKind.student": "Student CV",
  "cv.docKind.fresh": "Fresh graduate CV",

  // ── New sections ──────────────────────────────────────────────────
  "cv.section.coursework": "Relevant coursework",
  "cv.section.extracurricular": "Extracurricular activities",
  "cv.section.training": "Training",
  "cv.section.objective": "Career objective",
  "cv.targetPosition": "Target position",

  // ── Sections panel ────────────────────────────────────────────────
  "cv.sectionsPanel": "Sections",
  "cv.sectionsHint":
    "Show, hide and reorder the sections that appear on your document.",
  "cv.showSection": "Show section",
  "cv.sectionHeading": "Heading for this section",
  "cv.sectionHeadingHint": "Leave blank to keep the default heading.",
  "cv.sectionsEmpty": "No section is visible yet. Add one below.",

  // ── Templates ─────────────────────────────────────────────────────
  "cv.template.academic": "Elegant Academic",
  "cv.template.student": "Student Focused",
  "cv.template.fresh": "Fresh Graduate",
  "cv.template.corporate": "Corporate Blue",
  "cv.template.monochrome": "Premium Monochrome",
  "cv.templateHint.academic":
    "Serif type, justified text and scholarly rules.",
  "cv.templateHint.student":
    "Centred headings and compact spacing for academic CVs.",
  "cv.templateHint.fresh":
    "Numbered sections with a bright accent for first-time applicants.",
  "cv.templateHint.corporate":
    "A blue masthead and coloured headings for corporate applications.",
  "cv.templateHint.monochrome":
    "Wide-tracked capitals and hairline rules with no colour.",
  "cv.ats": "ATS-friendly",
  "cv.decorative": "Decorative",
  "cv.atsHint": "Plain single-column text that strict ATS parsers read in order.",
  "cv.decorativeHint":
    "Visually rich layout — some strict ATS parsers may read it less reliably.",

  // ── Writing tips ──────────────────────────────────────────────────
  "cv.tips": "Writing tips",
  "cv.tip.summary":
    "Aim for two or three lines: who you are, one proof point, and the role you want.",
  "cv.tip.entry":
    "Start each bullet with an action verb and add a result you can verify.",
  "cv.tip.project":
    "Say what the project does, your part in it, and the tools you used.",
  "cv.tip.skills":
    "List skills you can demonstrate, most relevant to the job first.",
  "cv.tip.education":
    "Add the board or university, group or department, year and result.",

  // ── Account gating ────────────────────────────────────────────────
  "cv.signInToSave":
    "Sign in to save this document to your account. Your draft stays in this browser.",
  "cv.librarySignIn":
    "Sign in to save and manage documents from your account.",

  // ── Templates gallery ─────────────────────────────────────────────
  "tpl.title": "Resume Templates",
  "tpl.intro":
    "Pick a layout to start with. Your information stays in place when you switch templates.",
  "tpl.use": "Use this template",
  "tpl.inUse": "In use",
  "tpl.atsNote":
    "Templates marked decorative may read less reliably in strict ATS software.",

  // ── Document manager ──────────────────────────────────────────────
  "mgr.title": "My CVs",
  "mgr.intro":
    "Keep separate documents for different roles. Each one stores its own content and template.",
  "mgr.empty": "You have no saved documents yet.",
  "mgr.signIn": "Sign in to see the documents saved to your account.",
  "mgr.rename": "Rename",
  "mgr.updated": "Updated {date}",
  "mgr.renameLabel": "New document name",
  "mgr.renamed": "Document renamed.",
  "mgr.edit": "Edit",

  // ── PDF export ────────────────────────────────────────────────────
  "exp.title": "Resume PDF Export",
  "exp.intro":
    "Choose a document and download it as a print-ready A4 PDF with selectable text.",
  "exp.choose": "Choose a document",
  "exp.draft": "Current browser draft",
  "exp.none": "No documents available yet. Create one in the CV Builder first.",
  "exp.signIn":
    "Sign in to export documents saved to your account. Your browser draft is still available.",
  "exp.hint":
    "In the print dialog choose Save as PDF. The suggested file name comes from the document title.",

  // ── Letters: shared ───────────────────────────────────────────────
  "letter.settings": "Letter settings",
  "letter.details": "Letter details",
  "letter.detailsHint":
    "Fill in what you know. Anything you leave empty becomes an editable placeholder in the draft.",
  "letter.body": "Letter body",
  "letter.bodyHint":
    "Generate a first draft from your details, then edit any line you like.",
  "letter.generate": "Generate draft",
  "letter.replaceConfirm": "Discard the current letter and start over?",
  "letter.generateConfirm":
    "Replace the current paragraphs with a freshly generated draft?",
  "letter.generated": "Draft created. Every paragraph stays editable.",
  "letter.addParagraph": "Add paragraph",
  "letter.removeParagraph": "Remove paragraph",
  "letter.paragraph": "Paragraph {number}",
  "letter.docTitle": "Document title",
  "letter.docTitleHint": "Used as the suggested PDF file name.",
  "letter.template": "Letter template",
  "letter.template.business": "Formal Business",
  "letter.template.modern": "Modern",
  "letter.template.compact": "Compact",
  "letter.templateHint.business":
    "Traditional serif letter with generous spacing.",
  "letter.templateHint.modern":
    "Clean sans-serif letter with a highlighted subject line.",
  "letter.templateHint.compact":
    "Dense single-spaced letter that stays on one page.",
  "letter.style": "Writing style",
  "letter.style.formal": "Formal",
  "letter.style.concise": "Concise",
  "letter.style.short": "Short & professional",
  "letter.style.appreciative": "Appreciative & polite",
  "letter.style.banglaFormal": "Bangla formal",
  "letter.sample": "Load sample",
  "letter.sampleFlag": "Fictional sample letter",
  "letter.sampleNote":
    "This example uses fictional names and details. Replace them with your own.",
  "letter.sampleUse": "Mark as my letter",
  "letter.sampleConfirm":
    "Have you replaced the fictional sample details with your own?",
  "letter.emptyPreview": "Add details to see your letter here.",
  "letter.subject": "Subject",
  "letter.signoff": "Sign-off",
  "letter.disclaimer":
    "Draft for review — the named referee must check and approve this letter before it is issued. It is not a signed reference.",
  "letter.tips": "Writing tips",
  "letter.tip.cover":
    "Match the letter to the job: name the role, two relevant skills and one result.",
  "letter.tip.jobApplication":
    "State the position clearly in the first paragraph and keep the rest factual.",
  "letter.tip.resignation":
    "Keep the tone factual and polite. You do not have to give a reason.",
  "letter.tip.reference":
    "Only include strengths and achievements the referee can confirm.",

  // ── Letters: titles and introductions ─────────────────────────────
  "letter.title.cover": "Cover Letter Builder",
  "letter.title.jobApplication": "Job Application Letter Maker",
  "letter.title.resignation": "Resignation Letter Maker",
  "letter.title.reference": "Reference Letter Maker",
  "letter.intro.cover":
    "Introduce yourself for a specific role and connect your skills to the employer's needs.",
  "letter.intro.jobApplication":
    "Send a formal application for an advertised or speculative position.",
  "letter.intro.resignation":
    "Inform your employer of your decision with the right dates and notice period.",
  "letter.intro.reference":
    "Draft a reference letter that the referee reviews and approves before it is issued.",

  // ── Letters: cover ────────────────────────────────────────────────
  "letter.field.applicantName": "Your name",
  "letter.field.applicantEmail": "Your email",
  "letter.field.applicantPhone": "Your phone",
  "letter.field.applicantLocation": "Your address / location",
  "letter.field.recipientName": "Recipient name",
  "letter.field.recipientDesignation": "Recipient designation",
  "letter.field.companyName": "Company name",
  "letter.field.jobPosition": "Job position",
  "letter.field.jobReference": "Job reference",
  "letter.field.relevantSkills": "Relevant skills",
  "letter.field.relevantExperience": "Relevant experience",
  "letter.field.interestReason": "Why you are interested",
  "letter.field.achievement": "Relevant achievement",
  "letter.field.additionalMessage": "Additional message",
  "letter.field.date": "Letter date",

  // ── Letters: job application ──────────────────────────────────────
  "letter.field.applicantAddress": "Your address",
  "letter.field.phone": "Phone number",
  "letter.field.email": "Email address",
  "letter.field.companyAddress": "Company address",
  "letter.field.adReference": "Advertisement reference",
  "letter.field.qualifications": "Qualifications",
  "letter.field.additionalInfo": "Additional information",

  // ── Letters: resignation ──────────────────────────────────────────
  "letter.field.employeeName": "Employee name",
  "letter.field.employeePosition": "Your position",
  "letter.field.managerName": "Manager name",
  "letter.field.managerDesignation": "Manager designation",
  "letter.field.resignationDate": "Resignation date",
  "letter.field.lastWorkingDay": "Last working day",
  "letter.field.reason": "Reason for resigning",
  "letter.field.noticePeriod": "Notice period",

  // ── Letters: reference ────────────────────────────────────────────
  "letter.field.refereeName": "Referee name",
  "letter.field.refereeDesignation": "Referee designation",
  "letter.field.refereeOrganization": "Referee organization",
  "letter.field.refereeEmail": "Referee email",
  "letter.field.refereePhone": "Referee phone",
  "letter.field.relationship": "Professional relationship",
  "letter.field.candidateName": "Candidate name",
  "letter.field.targetPosition": "Target position / purpose",
  "letter.field.skills": "Relevant skills",
  "letter.field.strengths": "Strengths",
  "letter.field.achievements": "Achievements you can confirm",
  "letter.field.durationKnown": "Duration of the relationship",
  "letter.field.recipientOrganization": "Recipient organization",
  "letter.field.additionalContext": "Additional context",

  // ── Letters: paragraph labels ─────────────────────────────────────
  "letter.para.greeting": "Greeting",
  "letter.para.opening": "Opening paragraph",
  "letter.para.qualifications": "Relevant qualifications",
  "letter.para.interest": "Interest in the company or role",
  "letter.para.achievement": "Relevant achievement",
  "letter.para.additional": "Additional information",
  "letter.para.closing": "Closing paragraph",
  "letter.para.statement": "Resignation statement",
  "letter.para.dates": "Dates and notice period",
  "letter.para.appreciation": "Appreciation",
  "letter.para.reason": "Reason for resigning",
  "letter.para.relationship": "Relationship to the candidate",
  "letter.para.assessment": "Assessment",
  "letter.para.custom": "Custom paragraph",
  "letter.validation.date": "Enter a valid date in YYYY-MM-DD format.",
  "export.title": "Resume PDF Export",
  "export.intro": "Open a saved CV or resume and download it as a print-ready A4 PDF. The preview and exported PDF use the same A4 layout.",
  "export.signIn": "Sign in to access your saved documents and export them as PDF.",
  "export.hint": "Select a document to open it in the editor. Check the preview, then use Export PDF to print or save it as a PDF.",
  "export.empty": "No saved documents found yet. Create a CV or resume first, save it, then come back here to export.",
  "export.create": "Create a CV",
  "export.action": "Open & Export PDF",
} as const
