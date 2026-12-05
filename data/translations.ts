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
