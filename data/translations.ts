import type { Language } from "@/types"


export const en = {
  "common.search": "Search tools...",
  "common.searchLabel": "Search Prepza tools",
  "common.noResults": "No tools match your search.",
  "common.close": "Close",
  "common.skipToContent": "Skip to main content",
  "common.loading": "Loading...",
  "common.backToDashboard": "Back to dashboard",
  "common.comingSoon": "Coming soon",
  "common.ready": "Ready to use",

  "nav.mainNavigation": "Main navigation",
  "nav.dashboard": "Dashboard",
  "nav.collapse": "Collapse sidebar",
  "nav.expand": "Expand sidebar",
  "nav.openMenu": "Open navigation menu",
  "nav.workspace": "Workspace",

  "settings.language": "Language",
  "settings.theme": "Theme",
  "settings.fontSize": "Text size",
  "settings.light": "Light",
  "settings.dark": "Dark",
  "settings.highContrast": "High contrast",
  "settings.normal": "Normal",
  "settings.large": "Large",

  "profile.account": "Account",
  "profile.signedInAs": "Signed in as",
  "profile.signOut": "Sign out",
  "profile.signingOut": "Signing out...",

  "dashboard.greeting.morning": "Good morning",
  "dashboard.greeting.afternoon": "Good afternoon",
  "dashboard.greeting.evening": "Good evening",
  "dashboard.tagline": "Your Preparation, Simplified.",
  "dashboard.intro":
    "Exam prep, applications, documents, and career tools — all in one place, processed privately in your browser.",
  "dashboard.stats.tools": "Tools",
  "dashboard.stats.categories": "Categories",
  "dashboard.stats.languages": "Languages",
  "dashboard.stats.local": "Local processing",
  "dashboard.categoriesTitle": "Browse by category",
  "dashboard.allToolsTitle": "All tools",
  "dashboard.allToolsSubtitle": "Pick a tool to get started.",
  "dashboard.filterAll": "All",
  "dashboard.toolCountOne": "1 tool",
  "dashboard.toolCountMany": "{count} tools",
  "dashboard.recentTitle": "Recently used",
  "dashboard.quickTitle": "Quick access",
  "dashboard.quickSubtitle": "Handy shortcuts to the most-used tools.",
  "dashboard.tipsTitle": "Helpful tips",
  "dashboard.tip1":
    "Use the search bar in the navbar to jump to any tool instantly.",
  "dashboard.tip2":
    "Document tools run entirely in your browser — your files never leave your device.",
  "dashboard.tip3":
    "Switch language, theme, or text size anytime from the navbar. Your choice is saved on this device.",
  "dashboard.tip4":
    "Your recent tools and preferences are stored locally, never on a server.",

  "tool.plannedFeatures": "Planned features",
  "tool.underDevelopment":
    "This tool is under active development. The page below describes what will be available — nothing is simulated yet.",
  "tool.openTool": "Open tool page",

  "auth.signInTitle": "Welcome back",
  "auth.signInSubtitle": "Sign in to continue to Prepza.",
  "auth.signUpTitle": "Create your account",
  "auth.signUpSubtitle": "Start preparing with Prepza — it's free.",
  "auth.fullName": "Full name",
  "auth.email": "Email address",
  "auth.password": "Password",
  "auth.confirmPassword": "Confirm password",
  "auth.rememberMe": "Remember me",
  "auth.signIn": "Sign in",
  "auth.signUp": "Create account",
  "auth.noAccount": "Don't have an account?",
  "auth.haveAccount": "Already have an account?",
  "auth.showPassword": "Show password",
  "auth.hidePassword": "Hide password",
  "auth.signingIn": "Signing in...",
  "auth.creatingAccount": "Creating account...",
  "auth.signUpSuccess": "Account created! Redirecting you to the dashboard...",
  "auth.privacyNote":
    "Your documents are processed locally. We only store your account details.",

  "auth.error.nameRequired": "Please enter your full name.",
  "auth.error.nameShort": "Name must be at least 2 characters.",
  "auth.error.emailRequired": "Please enter your email address.",
  "auth.error.emailInvalid": "Please enter a valid email address.",
  "auth.error.passwordRequired": "Please enter your password.",
  "auth.error.passwordShort": "Password must be at least 8 characters.",
  "auth.error.passwordMismatch": "Passwords do not match.",
  "auth.error.invalidCredentials":
    "Invalid email or password. Please try again.",
  "auth.error.emailExists": "An account with this email already exists.",
  "auth.error.rateLimited":
    "Too many attempts. Please wait a moment and try again.",
  "auth.error.network":
    "Could not reach the server. Check your connection and try again.",
  "auth.error.generic": "Something went wrong. Please try again.",

  "auth.brandingHeadline": "Everything you need to prepare — in one place.",
  "auth.brandingSub":
    "Documents, calculators, and career tools that run privately in your browser.",
  "auth.feature.tools":
    "11 practical tools for study, documents, and job applications.",
  "auth.feature.privacy":
    "Files are processed on your device — never uploaded.",
  "auth.feature.free": "Free to use, with no paid API keys.",
  "auth.brandingFooter": "Privacy first. Your data stays yours.",
  "auth.welcomeBack": "Welcome back",
  "auth.createTitle": "Create your account",
  "auth.signInSub": "Sign in to continue to your dashboard.",
  "auth.signUpSub": "It only takes a minute — and it's free.",
  "auth.backToHome": "Back to home",
  "auth.namePlaceholder": "e.g. Rahim Uddin",
  "auth.emailPlaceholder": "you@example.com",
  "auth.passwordPlaceholder": "At least 8 characters",
  "auth.passwordHint":
    "Use at least 8 characters. A mix of letters and numbers is recommended.",
  "auth.error.fillAll": "Please fill in all the fields.",
  "auth.error.signUpFailed": "Could not create your account. Please try again.",

  "settings.langEnglish": "English",
  "settings.langBangla": "বাংলা",

  "nav.privacyNote": "Local-first — your data stays on this device.",
  appVersion: "v1.0.0",

  "dashboard.stats.localValue": "On-device",

  "photoMaker.privacyNote":
    "Processed entirely in your browser — your photo is never uploaded.",
  "photoMaker.uploadTitle": "Upload",
  "photoMaker.signature.title": "Add your signature",
  "photoMaker.signature.uploadHint": "Upload a scan or a clear photo of your signature. Use dark ink on plain white paper for best results.",
  "photoMaker.signature.draw": "Draw your signature",
  "photoMaker.signature.drawHint": "Sign inside the box with a mouse, stylus, or finger. Leave a little space around the edges.",
  "photoMaker.signature.use": "Use this signature",
  "photoMaker.signature.clear": "Clear drawing",
  "photoMaker.signature.error": "The drawing could not be read. Try again or upload a signature image.",
  "photoMaker.signature.oversize": "This file was not downloaded. Choose a white background and JPEG, then try again.",
  "photoMaker.chooseFile": "Choose an image",
  "photoMaker.dropHint": "or drag and drop here",
  "photoMaker.replaceFile": "Replace image",
  "photoMaker.clear": "Remove image",
  "photoMaker.allowedTypes": "JPG, PNG, or WebP · up to 10 MB",
  "photoMaker.sourceInfo": "Source image",
  "photoMaker.dimensions": "Dimensions",
  "photoMaker.fileSize": "File size",
  "photoMaker.fileName": "File",
  "photoMaker.loading": "Preparing your image…",

  "photoMaker.editTitle": "Adjust",
  "photoMaker.rotateLeft": "Rotate left",
  "photoMaker.rotateRight": "Rotate right",
  "photoMaker.removeBackground": "Remove background",
  "photoMaker.removingBackground": "Removing background…",
  "photoMaker.removingModel":
    "Downloading the background-removal model on first use — this can take a while.",
  "photoMaker.backgroundRemoved": "Background removed.",
  "photoMaker.resetImage": "Reset to original",

  "photoMaker.backgroundTitle": "Background",
  "photoMaker.backgroundNote":
    "Background removal and editing run on your device — nothing is uploaded.",

  "photoMaker.cropTitle": "Crop",
  "photoMaker.cropHint":
    "Drag the corners to frame the image. With a corner focused, the arrow keys resize it.",
  "photoMaker.cropRegion": "Crop region — arrow keys move it",
  "photoMaker.resetCrop": "Fit to frame",

  "photoMaker.exportTitle": "Export",
  "photoMaker.presetTitle": "Size preset",
  "photoMaker.customWidth": "Width (px)",
  "photoMaker.customHeight": "Height (px)",
  "photoMaker.formatTitle": "File format",
  "photoMaker.formatLocked": "PNG is required for a transparent background.",
  "photoMaker.previewLabel": "Result preview",
  "photoMaker.download": "Download image",
  "photoMaker.downloading": "Preparing your download…",
  "photoMaker.sizeNote":
    "File size is measured from the exported file, never estimated.",
  "photoMaker.outputSize": "Output size",
  "photoMaker.actualSize": "Actual file size",
  "photoMaker.targetSize": "Target size",
  "photoMaker.noTarget": "No target for this preset",
  "photoMaker.meetsTarget": "Meets the target",
  "photoMaker.aboveTarget": "Above the target",
  "photoMaker.jpegQuality": "JPEG quality",
  "photoMaker.notExported": "Not exported yet",
  "photoMaker.pngNote":
    "PNG compression cannot be tuned to a size target. Use JPEG with a white or sky-blue background for a smaller file.",
  "photoMaker.jpegNote":
    "If the file stays above the target, try a simpler photo or a smaller custom size.",

  "photoMaker.error.unsupportedType":
    "That file type is not supported. Please choose a JPG, PNG, or WebP image.",
  "photoMaker.error.tooLarge":
    "That file is too large. The maximum size is 10 MB.",
  "photoMaker.error.empty":
    "That file is empty. Please choose another image.",
  "photoMaker.error.decode":
    "That file could not be read as an image. Please try a different file.",
  "photoMaker.error.bgRemoval":
    "Background removal failed. The model downloads from the internet on first use, so check your connection and try again.",
  "photoMaker.error.export":
    "The image could not be exported. Please try again.",
  "photoMaker.error.customSize":
    "Enter a width and height between 16 and 4000 pixels.",

  "signOut.failed": "Could not sign out. Please try again.",
} as const

export type TranslationKey = keyof typeof en

export const bn: Record<TranslationKey, string> = {
  "common.search": "টুল খুঁজুন...",
  "common.searchLabel": "Prepza টুল অনুসন্ধান",
  "common.noResults": "আপনার অনুসন্ধানে কোনো টুল মেলেনি।",
  "common.close": "বন্ধ করুন",
  "common.skipToContent": "মূল কন্টেন্টে যান",
  "common.loading": "লোড হচ্ছে...",
  "common.backToDashboard": "ড্যাশবোর্ডে ফিরে যান",
  "common.comingSoon": "শীঘ্রই আসছে",
  "common.ready": "ব্যবহারযোগ্য",

  "nav.mainNavigation": "প্রধান নেভিগেশন",
  "nav.dashboard": "ড্যাশবোর্ড",
  "nav.collapse": "সাইডবার সংকুচিত করুন",
  "nav.expand": "সাইডবার বিস্তৃত করুন",
  "nav.openMenu": "নেভিগেশন মেনু খুলুন",
  "nav.workspace": "ওয়ার্কস্পেস",

  "settings.language": "ভাষা",
  "settings.theme": "থিম",
  "settings.fontSize": "লেখার আকার",
  "settings.light": "লাইট",
  "settings.dark": "ডার্ক",
  "settings.highContrast": "হাই কন্ট্রাস্ট",
  "settings.normal": "স্বাভাবিক",
  "settings.large": "বড়",

  "profile.account": "অ্যাকাউন্ট",
  "profile.signedInAs": "সাইন ইন করেছেন",
  "profile.signOut": "সাইন আউট",
  "profile.signingOut": "সাইন আউট হচ্ছে...",

  "dashboard.greeting.morning": "শুভ সকাল",
  "dashboard.greeting.afternoon": "শুভ দুপুর",
  "dashboard.greeting.evening": "শুভ সন্ধ্যা",
  "dashboard.tagline": "আপনার প্রস্তুতি, সহজীকৃত।",
  "dashboard.intro":
    "পরীক্ষার প্রস্তুতি, আবেদন, নথি ও ক্যারিয়ার টুল — সব এক জায়গায়, আপনার ব্রাউজারেই নিরাপদে প্রসেসিং।",
  "dashboard.stats.tools": "টুল",
  "dashboard.stats.categories": "ক্যাটাগরি",
  "dashboard.stats.languages": "ভাষা",
  "dashboard.stats.local": "লোকাল প্রসেসিং",
  "dashboard.categoriesTitle": "ক্যাটাগরি অনুযায়ী দেখুন",
  "dashboard.allToolsTitle": "সব টুল",
  "dashboard.allToolsSubtitle": "শুরু করতে একটি টুল বেছে নিন।",
  "dashboard.filterAll": "সব",
  "dashboard.toolCountOne": "১ টি টুল",
  "dashboard.toolCountMany": "{count} টি টুল",
  "dashboard.recentTitle": "সাম্প্রতিক ব্যবহৃত",
  "dashboard.quickTitle": "কুইক অ্যাকাসেস",
  "dashboard.quickSubtitle": "বেশি ব্যবহৃত টুলের সুবিধাজনক শর্টকাট।",
  "dashboard.tipsTitle": "সহায় টিপস",
  "dashboard.tip1": "নেভিগেশন বারের সার্চ বার দিয়ে যেকোনো টুলে তাৎক্ষণিক যান।",
  "dashboard.tip2":
    "নথির টুল সম্পূর্ণ আপনার ব্রাউজারেই চলে — আপনার ফাইল কোথাও যায় না।",
  "dashboard.tip3":
    "যেকোনো সময় নেভিগেশন বার থেকে ভাষা, থিম বা লেখার আকার বদলান। আপনার পছন্দ এই ডিভাইসেই সংরক্ষিত হয়।",
  "dashboard.tip4":
    "সাম্প্রতিক টুল ও পছন্দ শুধু স্থানীয়ভাবে সংরক্ষিত হয়, কোনো সার্ভারে নয়।",

  "tool.plannedFeatures": "পরিকল্পিত ফিচার",
  "tool.underDevelopment":
    "এই টুলটি সক্রিয়ভাবে নির্মাণাধীন। নিচে যা যা পাওয়া যাবে তা বর্ণনা করা হয়েছে — এখনো কিছুই অনুকরণ করা হয়নি।",
  "tool.openTool": "টুল পেজ খুলুন",

  "auth.signInTitle": "ফিরে আসায় স্বাগতম",
  "auth.signInSubtitle": "Prepza-ত যেতে সাইন ইন করুন।",
  "auth.signUpTitle": "আপনার অ্যাকাউন্ট তৈরি করুন",
  "auth.signUpSubtitle": "Prepza দিয়ে প্রস্তুতি শুরু করুন — এটি বিনামূল্যে।",
  "auth.fullName": "পুরো নাম",
  "auth.email": "ইমেইল ঠিকানা",
  "auth.password": "পাসওয়ার্ড",
  "auth.confirmPassword": "পাসওয়ার্ড নিশ্চিত করুন",
  "auth.rememberMe": "আমাকে মনে রাখুন",
  "auth.signIn": "সাইন ইন",
  "auth.signUp": "অ্যাকাউন্ট তৈরি করুন",
  "auth.noAccount": "অ্যাকাউন্ট নেই?",
  "auth.haveAccount": "ইতিমধ্যে অ্যাকাউন্ট আছে?",
  "auth.showPassword": "পাসওয়ার্ড দেখুন",
  "auth.hidePassword": "পাসওয়ার্ড লুকান",
  "auth.signingIn": "সাইন ইন হচ্ছে...",
  "auth.creatingAccount": "অ্যাকাউন্ট তৈরি হচ্ছে...",
  "auth.signUpSuccess": "অ্যাকাউন্ট তৈরি হয়েছে! ড্যাশবোর্ডে নিয়ে যাওয়া হচ্ছে...",
  "auth.privacyNote":
    "আপনার নথি স্থানীয়ভাবে প্রসেস হয়। আমরা শুধু আপনার অ্যাকাউন্টের তথ্য সংরক্ষণ করি।",

  "auth.error.nameRequired": "আপনার পুরো নাম লিখুন।",
  "auth.error.nameShort": "নাম কমপক্ষে ২ অক্ষরের হতে হবে।",
  "auth.error.emailRequired": "ইমেইল ঠিকানা লিখুন।",
  "auth.error.emailInvalid": "সঠিক ইমেইল ঠিকানা লিখুন।",
  "auth.error.passwordRequired": "পাসওয়ার্ড লিখুন।",
  "auth.error.passwordShort": "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে।",
  "auth.error.passwordMismatch": "পাসওয়ার্ড দুটি মিলছে না।",
  "auth.error.invalidCredentials": "ইমেইল বা পাসওয়ার্ড ভুল। আবার চেষ্টা করুন।",
  "auth.error.emailExists": "এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট আছে।",
  "auth.error.rateLimited":
    "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ অপেক্ষা করে আবার চেষ্টা করুন।",
  "auth.error.network":
    "সার্ভারে যোগাযোগ হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
  "auth.error.generic": "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।",

  "auth.brandingHeadline": "প্রস্তুতির সবকিছু — এক জায়গায়।",
  "auth.brandingSub":
    "নথি, ক্যালকুলেটর ও ক্যারিয়ার টুল — আপনার ব্রাউজারেই প্রাইভেটভাবে চলে।",
  "auth.feature.tools": "পড়াশোনা, নথি ও চাকরির আবেদনের জন্য ১১টি ব্যবহারিক টুল।",
  "auth.feature.privacy": "ফাইল আপনার ডিভাইসেই প্রসেস হয় — কোথাও যায় না।",
  "auth.feature.free": "বিনামূল্যে ব্যবহারযোগ্য, কোনো পেইড API কী নেই।",
  "auth.brandingFooter": "গোপনীয়তা আগে। আপনার তথ্য আপনারই থাকে।",
  "auth.welcomeBack": "ফিরে আসায় স্বাগতম",
  "auth.createTitle": "আপনার অ্যাকাউন্ট তৈরি করুন",
  "auth.signInSub": "ড্যাশবোর্ডে যেতে সাইন ইন করুন।",
  "auth.signUpSub": "মাত্র এক মিনিট সময় লাগবে — আর এটি বিনামূল্যে।",
  "auth.backToHome": "হোমে ফিরে যান",
  "auth.namePlaceholder": "যেমন: রহিম উদ্দিন",
  "auth.emailPlaceholder": "you@example.com",
  "auth.passwordPlaceholder": "কমপক্ষে ৮ অক্ষর",
  "auth.passwordHint": "কমপক্ষে ৮ অক্ষর ব্যবহার করুন। অক্ষর ও সংখ্যার মিশ্রণ ভালো।",
  "auth.error.fillAll": "সব ঘর পূরণ করুন।",
  "auth.error.signUpFailed": "অ্যাকাউন্ট তৈরি করা যায়নি। আবার চেষ্টা করুন।",

  "settings.langEnglish": "English",
  "settings.langBangla": "বাংলা",

  "nav.privacyNote": "লোকাল-ফার্স্ট — তথ্য এই ডিভাইসেই থাকে।",
  appVersion: "v1.0.0",

  "dashboard.stats.localValue": "ডিভাইসেই",

  "photoMaker.privacyNote":
    "সম্পূর্ণ আপনার ব্রাউজারেই প্রসেস হয় — আপনার ছবি কোথাও আপলোড হয় না।",
  "photoMaker.uploadTitle": "আপলোড",
  "photoMaker.signature.title": "আপনার স্বাক্ষর যোগ করুন",
  "photoMaker.signature.uploadHint": "আপনার স্বাক্ষরের স্ক্যান বা পরিষ্কার ছবি আপলোড করুন। ভালো ফলের জন্য সাদা কাগজে গাঢ় কালি ব্যবহার করুন।",
  "photoMaker.signature.draw": "স্বাক্ষর আঁকুন",
  "photoMaker.signature.drawHint": "মাউস, স্টাইলাস বা আঙুল দিয়ে বাক্সের ভেতরে স্বাক্ষর করুন। চারপাশে একটু জায়গা রাখুন।",
  "photoMaker.signature.use": "এই স্বাক্ষর ব্যবহার করুন",
  "photoMaker.signature.clear": "আঁকা মুছুন",
  "photoMaker.signature.error": "আঁকা স্বাক্ষরটি পড়া যায়নি। আবার চেষ্টা করুন অথবা স্বাক্ষরের ছবি আপলোড করুন।",
  "photoMaker.signature.oversize": "ফাইলটি ডাউনলোড হয়নি। সাদা পটভূমি ও JPEG বেছে নিয়ে আবার চেষ্টা করুন।",
  "photoMaker.chooseFile": "ছবি বেছে নিন",
  "photoMaker.dropHint": "অথবা এখানে টেনে ছাড়ুন",
  "photoMaker.replaceFile": "ছবি বদলান",
  "photoMaker.clear": "ছবি সরান",
  "photoMaker.allowedTypes": "JPG, PNG, বা WebP · সর্বোচ্চ ১০ MB",
  "photoMaker.sourceInfo": "মূল ছবি",
  "photoMaker.dimensions": "মাপ",
  "photoMaker.fileSize": "ফাইলের সাইজ",
  "photoMaker.fileName": "ফাইল",
  "photoMaker.loading": "আপনার ছবি প্রস্তুত হচ্ছে…",

  "photoMaker.editTitle": "সমন্বয়",
  "photoMaker.rotateLeft": "বামে ঘোরান",
  "photoMaker.rotateRight": "ডানে ঘোরান",
  "photoMaker.removeBackground": "ব্যাকগ্রাউন্ড সরান",
  "photoMaker.removingBackground": "ব্যাকগ্রাউন্ড সরানো হচ্ছে…",
  "photoMaker.removingModel":
    "প্রথমবার ব্যাকগ্রাউন্ড মডেলটি ইন্টারনেট থেকে নামানো হচ্ছে — এতে সময় লাগতে পারে।",
  "photoMaker.backgroundRemoved": "ব্যাকগ্রাউন্ড সরানো হয়েছে।",
  "photoMaker.resetImage": "মূল ছবিতে ফিরুন",

  "photoMaker.backgroundTitle": "পটভূমি",
  "photoMaker.backgroundNote":
    "ব্যাকগ্রাউন্ড সরানো ও সম্পাদনা আপনার ডিভাইসেই হয় — কিছুই আপলোড হয় না।",

  "photoMaker.cropTitle": "ক্রপ",
  "photoMaker.cropHint":
    "ছবি ঠিক করতে কোণগুলো টেনে নিন। কোনো কোণ ফোকাস থাকলে অ্যারো কী দিয়ে মাপ বদলান।",
  "photoMaker.cropRegion": "ক্রপ এলাকা — অ্যারো কী দিয়ে সরান",
  "photoMaker.resetCrop": "ফ্রেম অনুযায়ী সাজান",

  "photoMaker.exportTitle": "এক্সপোর্ট",
  "photoMaker.presetTitle": "সাইজ প্রিসেট",
  "photoMaker.customWidth": "প্রস্থ (পিক্সেল)",
  "photoMaker.customHeight": "দৈর্ঘ্য (পিক্সেল)",
  "photoMaker.formatTitle": "ফাইল ফরম্যাট",
  "photoMaker.formatLocked": "স্বচ্ছ পটভূমির জন্য PNG আবশ্যক।",
  "photoMaker.previewLabel": "ফলাফল প্রিভিউ",
  "photoMaker.download": "ছবি ডাউনলোড",
  "photoMaker.downloading": "ডাউনলোড প্রস্তুত হচ্ছে…",
  "photoMaker.sizeNote":
    "ফাইলের সাইজ এক্সপোর্ট করা ফাইল থেকে মাপা হয়, অনুমান করা হয় না।",
  "photoMaker.outputSize": "আউটপুটের মাপ",
  "photoMaker.actualSize": "প্রকৃত ফাইল সাইজ",
  "photoMaker.targetSize": "লক্ষ্য সাইজ",
  "photoMaker.noTarget": "এই প্রিসেটের কোনো লক্ষ্য নেই",
  "photoMaker.meetsTarget": "লক্ষ্য পূরণ হয়েছে",
  "photoMaker.aboveTarget": "লক্ষ্যের চেয়ে বেশি",
  "photoMaker.jpegQuality": "JPEG কোয়ালিটি",
  "photoMaker.notExported": "এখনো এক্সপোর্ট করা হয়নি",
  "photoMaker.pngNote":
    "PNG কমপ্রেশন সাইজ লক্ষ্য অনুযায়ী সাজানো যায় না। ছোট ফাইলের জন্য সাদা বা আকাশি নীল পটভূমি দিয়ে JPEG ব্যবহার করুন।",
  "photoMaker.jpegNote":
    "ফাইল এখনো লক্ষ্যের চেয়ে বেশি থাকলে সহজ ছবি বা ছোট কাস্টম মাপ চেষ্টা করুন।",

  "photoMaker.error.unsupportedType":
    "এই ধরনের ফাইল সমর্থিত নয়। অনুগ্রহ করে একটি JPG, PNG বা WebP ছবি বেছে নিন।",
  "photoMaker.error.tooLarge":
    "ফাইলটি খুব বড়। সর্বোচ্চ সাইজ ১০ MB।",
  "photoMaker.error.empty":
    "ফাইলটি খালি। অনুগ্রহ করে অন্য একটি ছবি বেছে নিন।",
  "photoMaker.error.decode":
    "ফাইলটি ছবি হিসেবে পড়া যায়নি। অনুগ্রহ করে অন্য একটি ফাইল চেষ্টা করুন।",
  "photoMaker.error.bgRemoval":
    "ব্যাকগ্রাউন্ড সরানো যায়নি। প্রথমবার মডেলটি ইন্টারনেট থেকে নামে, তাই সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
  "photoMaker.error.export":
    "ছবি এক্সপোর্ট করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "photoMaker.error.customSize":
    "১৬ থেকে ৪০০০ পিক্সেলের মধ্যে প্রস্থ ও দৈর্ঘ্য লিখুন।",

  "signOut.failed": "সাইন আউট করা যায়নি। আবার চেষ্টা করুন।",
}

export const translations: Record<Language, Record<TranslationKey, string>> = {
  en,
  bn,
}

/** Bengali digits used when the interface language is Bangla. */
const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"]

export function localizeNumber(value: number, language: Language): string {
  if (language !== "bn") return String(value)
  return String(value)
    .split("")
    .map((char) => banglaDigits[Number(char)] ?? char)
    .join("")
}
