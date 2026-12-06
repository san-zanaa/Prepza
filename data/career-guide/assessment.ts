import { bilingual as b } from "./catalog.ts"

export const education = {
  ssc: b("SSC completed", "এসএসসি সম্পন্ন"),
  hsc: b("HSC completed", "এইচএসসি সম্পন্ন"),
  diploma: b("Diploma", "ডিপ্লোমা"),
  undergraduate: b(
    "Currently studying Honors / Bachelor’s",
    "অনার্স / স্নাতকে অধ্যয়নরত"
  ),
  graduate: b("Honors / Bachelor’s completed", "অনার্স / স্নাতক সম্পন্ন"),
  masters: b("Masters completed", "স্নাতকোত্তর সম্পন্ন"),
  other: b("Other", "অন্যান্য"),
}

export const levels = {
  beginner: b("Complete beginner", "একেবারে নতুন"),
  basic: b("Basic knowledge", "প্রাথমিক ধারণা আছে"),
  intermediate: b("Intermediate", "মধ্যম পর্যায়"),
  advanced: b("Advanced", "উন্নত পর্যায়"),
}

export const skillCategories = {
  programming: b("Programming", "প্রোগ্রামিং"),
  web: b("Web development", "ওয়েব ডেভেলপমেন্ট"),
  mobile: b("Mobile app development", "মোবাইল অ্যাপ ডেভেলপমেন্ট"),
  ux: b("UI/UX design", "UI/UX ডিজাইন"),
  graphic: b("Graphic design", "গ্রাফিক ডিজাইন"),
  marketing: b("Digital marketing", "ডিজিটাল মার্কেটিং"),
  data: b("Data analysis", "ডেটা অ্যানালাইসিস"),
  communication: b("Communication", "যোগাযোগ"),
  office: b("Microsoft Office", "মাইক্রোসফট অফিস"),
  business: b("Business & management", "ব্যবসা ও ব্যবস্থাপনা"),
  writing: b("Writing & content creation", "লেখালেখি ও কনটেন্ট তৈরি"),
}

export const learningLanguages = {
  bn: b("Bangla", "বাংলা"),
  en: b("English", "ইংরেজি"),
  both: b("Both", "উভয়"),
}

export const methods = {
  video: b("Video tutorials", "ভিডিও টিউটোরিয়াল"),
  docs: b("Documentation", "ডকুমেন্টেশন"),
  projects: b("Practical projects", "ব্যবহারিক প্রকল্প"),
  reading: b("Reading / articles", "পড়া / নিবন্ধ"),
  interactive: b("Interactive exercises", "ইন্টারঅ্যাকটিভ অনুশীলন"),
}

export type Level = keyof typeof levels
export type Method = keyof typeof methods
export type SkillCategory = keyof typeof skillCategories

export interface Assessment {
  education: keyof typeof education | ""
  subject: string
  institution: string
  year: string
  studyLevel: string
  level: Level | ""
  skills: SkillCategory[]
  customSkills: string[]
  career: string
  customCareer: string
  minutes: number
  days: number
  language: keyof typeof learningLanguages
  methods: Method[]
}

export const emptyAssessment: Assessment = {
  education: "",
  subject: "",
  institution: "",
  year: "",
  studyLevel: "",
  level: "",
  skills: [],
  customSkills: [],
  career: "",
  customCareer: "",
  minutes: 60,
  days: 5,
  language: "both",
  methods: [],
}

export const studyMinutes = [15, 30, 45, 60, 90, 120, 180, 240]
export const studyDays = [1, 2, 3, 4, 5, 6, 7]

export const sampleAssessment: Assessment = {
  ...emptyAssessment,
  education: "undergraduate",
  subject: "English",
  career: "frontend",
  level: "beginner",
  methods: ["docs", "projects"],
}
