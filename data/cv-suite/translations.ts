/**
 * English and Bangla strings for the CV & Resume Tools suite.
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

export const cvSuiteBn = {
  // ── Suite dashboard ───────────────────────────────────────────────
  "suite.title": "সিভি ও রিজিউমে টুলস",
  "suite.intro":
    "প্রস্তুত টেমপ্লেট ও সহজ PDF রপ্তানিসহ পেশাদার সিভি, রিজিউম ও ক্যারিয়ার ডকুমেন্ট তৈরি করুন।",
  "suite.category.career": "সিভি ও রিজিউম",
  "suite.category.letters": "ক্যারিয়ার চিঠি",
  "suite.category.manage": "ডকুমেন্ট ব্যবস্থাপনা",
  "suite.open": "টুল খুলুন",
  "suite.back": "সিভি ও রিজিউম টুলসে ফিরুন",

  "suite.tools.cv": "সিভি বিল্ডার",
  "suite.tools.resume": "রিজিউম বিল্ডার",
  "suite.tools.student": "ছাত্র সিভি মেকার",
  "suite.tools.fresh": "ফ্রেশ গ্র্যাজুয়েট সিভি মেকার",
  "suite.tools.templates": "রিজিউম টেমপ্লেট",
  "suite.tools.coverLetter": "কভার লেটার বিল্ডার",
  "suite.tools.jobLetter": "চাকরির আবেদনপত্র মেকার",
  "suite.tools.resignationLetter": "পদত্যাগপত্র মেকার",
  "suite.tools.referenceLetter": "রেফারেন্স লেটার মেকার",
  "suite.tools.export": "রিজিউম PDF রপ্তানি",
  "suite.tools.manager": "আমার সিভি",

  "suite.descs.cv":
    "শিক্ষা, দক্ষতা, প্রকল্প, অভিজ্ঞতা ও রেফারেন্সসহ পূর্ণাঙ্গ কারিকুলাম ভিটে তৈরি করুন।",
  "suite.descs.resume":
    "একটি নির্দিষ্ট পদের জন্য গুরুত্বপূর্ণ যোগ্যতা এক পাতায় সংক্ষেপে দেখান।",
  "suite.descs.student":
    "কম বা কোনো কাজের অভিজ্ঞতা না থাকলে শিক্ষা, প্রকল্প ও কর্মকাণ্ড দিয়ে সিভি তৈরি করুন।",
  "suite.descs.fresh":
    "কোর্সওয়ার্ক, প্রকল্প ও ইন্টার্নশিপকে প্রথম চাকরির জন্য এন্ট্রি-লেভেল সিভিতে রূপ দিন।",
  "suite.descs.templates":
    "আটটি পেশাদার A4 লেআউট তুলনা করুন, তথ্য না হারিয়ে টেমপ্লেট বদলান।",
  "suite.descs.coverLetter":
    "আপনার দক্ষতাকে পদের সঙ্গে মিলিয়ে সুবিন্যস্ত কভার লেটার লিখুন।",
  "suite.descs.jobLetter":
    "ইংরেজি বা বাংলায় আনুষ্ঠানিক চাকরির আবেদনপত্র তৈরি করুন।",
  "suite.descs.resignationLetter":
    "সঠিক তারিখ ও নোটিশ পিরিয়ডসহ শোভন পদত্যাগপত্র খসড়া করুন।",
  "suite.descs.referenceLetter":
    "রেফারেন্স যাচাই ও অনুমোদনের জন্য খসড়া রেফারেন্স লেটার তৈরি করুন।",
  "suite.descs.export":
    "সংরক্ষিত যেকোনো সিভি খুলে প্রিন্ট-প্রস্তুত A4 PDF হিসেবে ডাউনলোড করুন।",
  "suite.descs.manager":
    "বিভিন্ন পদের জন্য আলাদা সিভি তৈরি, অনুলিপি, নাম পরিবর্তন ও মুছে ফেলুন।",

  // ── Document types ────────────────────────────────────────────────
  "cv.documentType": "ডকুমেন্টের ধরন",
  "cv.docKind.cv": "পূর্ণাঙ্গ সিভি",
  "cv.docKind.resume": "রিজিউম",
  "cv.docKind.student": "ছাত্র সিভি",
  "cv.docKind.fresh": "ফ্রেশ গ্র্যাজুয়েট সিভি",

  // ── New sections ──────────────────────────────────────────────────
  "cv.section.coursework": "প্রাসঙ্গিক কোর্সওয়ার্ক",
  "cv.section.extracurricular": "পাঠ্যক্রমবহির্ভূত কর্মকাণ্ড",
  "cv.section.training": "প্রশিক্ষণ",
  "cv.section.objective": "ক্যারিয়ার অবজেক্টিভ",
  "cv.targetPosition": "লক্ষ্য পদ",

  // ── Sections panel ────────────────────────────────────────────────
  "cv.sectionsPanel": "বিভাগসমূহ",
  "cv.sectionsHint":
    "ডকুমেন্টে যে বিভাগগুলো দেখা যাবে সেগুলো দেখান, লুকান ও ক্রম বদলান।",
  "cv.showSection": "বিভাগ দেখান",
  "cv.sectionHeading": "এই বিভাগের শিরোনাম",
  "cv.sectionHeadingHint": "ডিফল্ট শিরোনাম রাখতে খালি রাখুন।",
  "cv.sectionsEmpty": "এখনো কোনো বিভাগ দেখা যাচ্ছে না। নিচ থেকে যোগ করুন।",

  // ── Templates ─────────────────────────────────────────────────────
  "cv.template.academic": "এলিগ্যান্ট একাডেমিক",
  "cv.template.student": "ছাত্র-কেন্দ্রিক",
  "cv.template.fresh": "ফ্রেশ গ্র্যাজুয়েট",
  "cv.template.corporate": "কর্পোরেট ব্লু",
  "cv.template.monochrome": "প্রিমিয়াম মনোক্রোম",
  "cv.templateHint.academic":
    "সেরিফ টাইপ, জাস্টিফাই লেখা ও একাডেমিক রেখা।",
  "cv.templateHint.student":
    "একাডেমিক সিভির জন্য মাঝখানে শিরোনাম ও ঘনিষ্ঠ বিন্যাস।",
  "cv.templateHint.fresh":
    "প্রথমবার আবেদনকারীদের জন্য নম্বরযুক্ত বিভাগ ও উজ্জ্বল অ্যাকসেন্ট।",
  "cv.templateHint.corporate":
    "কর্পোরেট আবেদনের জন্য নীল মাস্টহেড ও রঙিন শিরোনাম।",
  "cv.templateHint.monochrome":
    "কোনো রঙ ছাড়া চওড়া ট্র্যাকিংযৼের ক্যাপিটাল ও পাতলা রেখা।",
  "cv.ats": "ATS-বান্ধব",
  "cv.decorative": "সজ্জিত",
  "cv.atsHint":
    "সাধারণ এক-কলামের লেখা, কঠোর ATS পার্সার ধারাবাহিকভাবে পড়তে পারে।",
  "cv.decorativeHint":
    "দৃশ্যত সমৃদ্ধ বিন্যাস — কিছু কঠোর ATS পার্সারে এটি কম নির্ভরযোগ্যভাবে পড়তে পারে।",

  // ── Writing tips ──────────────────────────────────────────────────
  "cv.tips": "লেখার পরামর্শ",
  "cv.tip.summary":
    "দুই-তিন লাইনের লক্ষ্য রাখুন: আপনি কে, একটি প্রমাণযোগ্য তথ্য, এবং কোন পদ খুঁজছেন।",
  "cv.tip.entry":
    "প্রতিটি বুলেট ক্রিয়াপদ দিয়ে শুরু করুন এবং যাচাইযোগ্য ফল যোগ করুন।",
  "cv.tip.project":
    "প্রকল্পটি কী করে, আপনার ভূমিকা ও ব্যবহৃত টুল উল্লেখ করুন।",
  "cv.tip.skills":
    "যে দক্ষতা প্রমাণ করতে পারেন সেগুলো লিখুন, চাকরির সবচেয়ে প্রাসঙ্গিক আগে।",
  "cv.tip.education":
    "বোর্ড বা বিশ্ববিদ্যালয়, গ্রুপ বা বিভাগ, বছর ও ফলাফল যোগ করুন।",

  // ── Account gating ────────────────────────────────────────────────
  "cv.signInToSave":
    "ডকুমেন্টটি অ্যাকাউন্টে সংরক্ষণ করতে সাইন ইন করুন। খসড়া এই ব্রাউজারে থাকবে।",
  "cv.librarySignIn":
    "অ্যাকাউন্ট থেকে ডকুমেন্ট সংরক্ষণ ও পরিচালনা করতে সাইন ইন করুন।",

  // ── Templates gallery ─────────────────────────────────────────────
  "tpl.title": "রিজিউম টেমপ্লেট",
  "tpl.intro":
    "শুরু করার জন্য একটি বিন্যাস বেছে নিন। টেমপ্লেট বদলালেও আপনার তথ্য থেকে যায়।",
  "tpl.use": "এই টেমপ্লেট ব্যবহার করুন",
  "tpl.inUse": "ব্যবহারে আছে",
  "tpl.atsNote":
    "সজ্জিত হিসেবে চিহ্নিত টেমপ্লেট কঠোর ATS সফটওয়্যারে কম নির্ভরযোগ্যভাবে পড়তে পারে।",

  // ── Document manager ──────────────────────────────────────────────
  "mgr.title": "আমার সিভি",
  "mgr.intro":
    "বিভিন্ন পদের জন্য আলাদা ডকুমেন্ট রাখুন। প্রতিটির নিজস্ব তথ্য ও টেমপ্লেট থাকে।",
  "mgr.empty": "এখনো কোনো সংরক্ষিত ডকুমেন্ট নেই।",
  "mgr.signIn": "অ্যাকাউন্টে সংরক্ষিত ডকুমেন্ট দেখতে সাইন ইন করুন।",
  "mgr.rename": "নাম বদলান",
  "mgr.updated": "আপডেট {date}",
  "mgr.renameLabel": "নতুন ডকুমেন্টের নাম",
  "mgr.renamed": "ডকুমেন্টের নাম বদলানো হয়েছে।",
  "mgr.edit": "সম্পাদনা",

  // ── PDF export ────────────────────────────────────────────────────
  "exp.title": "রিজিউম PDF রপ্তানি",
  "exp.intro":
    "একটি ডকুমেন্ট বেছে নিয়ে নির্বাচনযোগ্য লেখাসহ প্রিন্ট-প্রস্তুত A4 PDF ডাউনলোড করুন।",
  "exp.choose": "ডকুমেন্ট বেছে নিন",
  "exp.draft": "বর্তমান ব্রাউজার খসড়া",
  "exp.none":
    "এখনো কোনো ডকুমেন্ট নেই। আগে সিভি বিল্ডারে একটি তৈরি করুন।",
  "exp.signIn":
    "অ্যাকাউন্টে সংরক্ষিত ডকুমেন্ট রপ্তানি করতে সাইন ইন করুন। ব্রাউজার খসড়া তা-ও পাওয়া যাবে।",
  "exp.hint":
    "প্রিন্ট ডায়ালগে Save as PDF বেছে নিন। প্রস্তাবিত ফাইলের নাম ডকুমেন্টের শিরোনাম থেকে আসে।",

  // ── Letters: shared ───────────────────────────────────────────────
  "letter.settings": "চিঠির সেটিংস",
  "letter.details": "চিঠির তথ্য",
  "letter.detailsHint":
    "যা জানেন সেটি পূরণ করুন। খালি রাখা তথ্য খসড়ায় সম্পাদনাযোগ্য প্লেসহোল্ডার হিসেবে দেখানো হবে।",
  "letter.body": "চিঠির লেখা",
  "letter.bodyHint":
    "আপনার তথ্য থেকে প্রথম খসড়া তৈরি করুন, এরপর যেকোনো লাইন সম্পাদনা করুন।",
  "letter.generate": "খসড়া তৈরি করুন",
  "letter.replaceConfirm": "বর্তমান চিঠি বাতিল করে নতুন করে শুরু করবেন?",
  "letter.generateConfirm":
    "বর্তমান অনুচ্ছেদগুলো নতুন করে তৈরি খসড়া দিয়ে বদলাবেন?",
  "letter.generated": "খসড়া তৈরি হয়েছে। প্রতিটি অনুচ্ছেদ সম্পাদনাযোগ্য।",
  "letter.addParagraph": "অনুচ্ছেদ যোগ করুন",
  "letter.removeParagraph": "অনুচ্ছেদ সরান",
  "letter.paragraph": "অনুচ্ছেদ {number}",
  "letter.docTitle": "ডকুমেন্টের শিরোনাম",
  "letter.docTitleHint": "প্রস্তাবিত PDF ফাইলের নাম হিসেবে ব্যবহৃত হয়।",
  "letter.template": "চিঠির টেমপ্লেট",
  "letter.template.business": "আনুষ্ঠানিক বিজনেস",
  "letter.template.modern": "মডার্ন",
  "letter.template.compact": "কমপ্যাক্ট",
  "letter.templateHint.business":
    "প্রচুর ফাঁকসহ প্রথাগত সেরিফ চিঠি।",
  "letter.templateHint.modern":
    "হাইলাইট করা বিষয়সহ পরিচ্ছন্ন সান-সেরিফ চিঠি।",
  "letter.templateHint.compact":
    "এক পাতায় থাকে এমন ঘন এক-স্পেসড চিঠি।",
  "letter.style": "লেখার ধরন",
  "letter.style.formal": "আনুষ্ঠানিক",
  "letter.style.concise": "সংক্ষিপ্ত",
  "letter.style.short": "স্বল্প ও পেশাদার",
  "letter.style.appreciative": "শোভন ও সৌজন্যপূর্ণ",
  "letter.style.banglaFormal": "বাংলা আনুষ্ঠানিক",
  "letter.sample": "নমুনা লোড",
  "letter.sampleFlag": "কাল্পনিক নমুনা চিঠি",
  "letter.sampleNote":
    "এই নমুনায় কাল্পনিক নাম ও তথ্য ব্যবহার করা হয়েছে। সেগুলো আপনার নিজের দিয়ে বদলান।",
  "letter.sampleUse": "আমার চিঠি হিসেবে চিহ্নিত করুন",
  "letter.sampleConfirm":
    "কাল্পনিক নমুনা তথ্যের জায়গায় আপনার নিজের তথ্য দিয়েছেন কি?",
  "letter.emptyPreview": "চিঠি দেখতে তথ্য যোগ করুন।",
  "letter.subject": "বিষয়",
  "letter.signoff": "সমাপ্তি",
  "letter.disclaimer":
    "অনুমোদনের জন্য খসড়া — উল্লিখিত রেফারেন্সদাতাকে চিঠিটি যাচাই ও অনুমোদন করতে হবে। এটি স্বাক্ষরিত রেফারেন্স নয়।",
  "letter.tips": "লেখার পরামর্শ",
  "letter.tip.cover":
    "চিঠিটি চাকরির সঙ্গে মানানসই রাখুন: পদ, দুটি প্রাসঙ্গিক দক্ষতা ও একটি ফল উল্লেখ করুন।",
  "letter.tip.jobApplication":
    "প্রথম অনুচ্ছেদে পদটি স্পষ্টভাবে উল্লেখ করুন এবং বাকিটা তথ্যনির্ভর রাখুন।",
  "letter.tip.resignation":
    "স্বর তথ্যভিত্তিক ও শোভন রাখুন। কারণ জানানো বাধ্যতামূলক নয়।",
  "letter.tip.reference":
    "যে শক্তি ও অর্জন রেফারেন্সদাতা নিশ্চিত করতে পারেন শুধু সেগুলো রাখুন।",

  // ── Letters: titles and introductions ─────────────────────────────
  "letter.title.cover": "কভার লেটার বিল্ডার",
  "letter.title.jobApplication": "চাকরির আবেদনপত্র মেকার",
  "letter.title.resignation": "পদত্যাগপত্র মেকার",
  "letter.title.reference": "রেফারেন্স লেটার মেকার",
  "letter.intro.cover":
    "নির্দিষ্ট পদের জন্য নিজের পরিচয় দিন এবং দক্ষতাকে নিয়োগদাতার চাহিদার সঙ্গে মিলিয়ে দিন।",
  "letter.intro.jobApplication":
    "বিজ্ঞাপিত বা সম্ভাব্য পদের জন্য আনুষ্ঠানিক আবেদন পাঠান।",
  "letter.intro.resignation":
    "সঠিক তারিখ ও নোটিশসহ সিদ্ধান্তটি কর্মদাতাকে জানান।",
  "letter.intro.reference":
    "রেফারেন্সদাতা যাচাই ও অনুমোদনের পরে প্রকাশযোগ্য একটি রেফারেন্স লেটার খসড়া করুন।",

  // ── Letters: cover ────────────────────────────────────────────────
  "letter.field.applicantName": "আপনার নাম",
  "letter.field.applicantEmail": "আপনার ইমেইল",
  "letter.field.applicantPhone": "আপনার ফোন",
  "letter.field.applicantLocation": "আপনার ঠিকানা / অবস্থান",
  "letter.field.recipientName": "প্রাপকের নাম",
  "letter.field.recipientDesignation": "প্রাপকের পদবি",
  "letter.field.companyName": "কোম্পানির নাম",
  "letter.field.jobPosition": "পদ",
  "letter.field.jobReference": "চাকরির রেফারেন্স",
  "letter.field.relevantSkills": "প্রাসঙ্গিক দক্ষতা",
  "letter.field.relevantExperience": "প্রাসঙ্গিক অভিজ্ঞতা",
  "letter.field.interestReason": "কেন আগ্রহী",
  "letter.field.achievement": "প্রাসঙ্গিক অর্জন",
  "letter.field.additionalMessage": "অতিরিক্ত বার্তা",
  "letter.field.date": "চিঠির তারিখ",

  // ── Letters: job application ──────────────────────────────────────
  "letter.field.applicantAddress": "আপনার ঠিকানা",
  "letter.field.phone": "ফোন নম্বর",
  "letter.field.email": "ইমেইল ঠিকানা",
  "letter.field.companyAddress": "কোম্পানির ঠিকানা",
  "letter.field.adReference": "বিজ্ঞাপনের রেফারেন্স",
  "letter.field.qualifications": "যোগ্যতা",
  "letter.field.additionalInfo": "অতিরিক্ত তথ্য",

  // ── Letters: resignation ──────────────────────────────────────────
  "letter.field.employeeName": "কর্মীর নাম",
  "letter.field.employeePosition": "আপনার পদ",
  "letter.field.managerName": "কর্মকর্তার নাম",
  "letter.field.managerDesignation": "কর্মকর্তার পদবি",
  "letter.field.resignationDate": "পদত্যাগের তারিখ",
  "letter.field.lastWorkingDay": "শেষ কর্মদিবস",
  "letter.field.reason": "পদত্যাগের কারণ",
  "letter.field.noticePeriod": "নোটিশ পিরিয়ড",

  // ── Letters: reference ────────────────────────────────────────────
  "letter.field.refereeName": "রেফারেন্সদাতার নাম",
  "letter.field.refereeDesignation": "রেফারেন্সদাতার পদবি",
  "letter.field.refereeOrganization": "প্রতিষ্ঠান",
  "letter.field.refereeEmail": "রেফারেন্সদাতার ইমেইল",
  "letter.field.refereePhone": "রেফারেন্সদাতার ফোন",
  "letter.field.relationship": "পেশাগত সম্পর্ক",
  "letter.field.candidateName": "প্রার্থীর নাম",
  "letter.field.targetPosition": "লক্ষ্য পদ / উদ্দেশ্য",
  "letter.field.skills": "প্রাসঙ্গিক দক্ষতা",
  "letter.field.strengths": "শক্তি",
  "letter.field.achievements": "যাচাইযোগ্য অর্জন",
  "letter.field.durationKnown": "পরিচয়ের সময়কাল",
  "letter.field.recipientOrganization": "প্রাপকের প্রতিষ্ঠান",
  "letter.field.additionalContext": "অতিরিক্ত প্রেক্ষাপট",

  // ── Letters: paragraph labels ─────────────────────────────────────
  "letter.para.greeting": "অভিবাদন",
  "letter.para.opening": "শুরুর অনুচ্ছেদ",
  "letter.para.qualifications": "প্রাসঙ্গিক যোগ্যতা",
  "letter.para.interest": "কোম্পানি বা পদে আগ্রহ",
  "letter.para.achievement": "প্রাসঙ্গিক অর্জন",
  "letter.para.additional": "অতিরিক্ত তথ্য",
  "letter.para.closing": "সমাপ্তির অনুচ্ছেদ",
  "letter.para.statement": "পদত্যাগের বিবৃতি",
  "letter.para.dates": "তারিখ ও নোটিশ পিরিয়ড",
  "letter.para.appreciation": "কৃতজ্ঞতা",
  "letter.para.reason": "পদত্যাগের কারণ",
  "letter.para.relationship": "প্রার্থীর সঙ্গে সম্পর্ক",
  "letter.para.assessment": "মূল্যায়ন",
  "letter.para.custom": "নিজস্ব অনুচ্ছেদ",
  "letter.validation.date": "YYYY-MM-DD ফরম্যাটে সঠিক তারিখ লিখুন।",
  "export.title": "রেজুমে PDF এক্সপোর্ট",
  "export.intro": "সংরক্ষিত সিভি বা রেজুমে খুলুন এবং প্রিন্ট-রেডি A4 PDF হিসেবে ডাউনলোড করুন। প্রিভিউ এবং PDF একই A4 লেআউট ব্যবহার করে।",
  "export.signIn": "আপনার সংরক্ষিত ডকুমেন্ট দেখতে এবং PDF হিসেবে এক্সপোর্ট করতে সাইন ইন করুন।",
  "export.hint": "এডিটরে খুলতে একটি ডকুমেন্ট বেছে নিন। প্রিভিউ দেখে তারপর PDF এক্সপোর্ট বাটন ব্যবহার করুন।",
  "export.empty": "এখনও কোনো সংরক্ষিত ডকুমেন্ট নেই। আগে একটি সিভি বা রেজুমে তৈরি করে সংরক্ষণ করুন, তারপর এখানে এসে PDF এক্সপোর্ট করুন।",
  "export.create": "সিভি তৈরি করুন",
  "export.action": "খুলুন ও PDF এক্সপোর্ট করুন",
} as const
