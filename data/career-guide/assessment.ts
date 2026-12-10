import { englishText as b } from "./catalog.ts"

export const education = {
  ssc: b("SSC completed"),
  hsc: b("HSC completed"),
  diploma: b("Diploma"),
  undergraduate: b("Currently studying Honors / Bachelor’s"),
  graduate: b("Honors / Bachelor’s completed"),
  masters: b("Masters completed"),
  other: b("Other"),
}

export const levels = {
  beginner: b("Complete beginner"),
  basic: b("Basic knowledge"),
  intermediate: b("Intermediate"),
  advanced: b("Advanced"),
}

export const skillCategories = {
  programming: b("Programming"),
  web: b("Web development"),
  mobile: b("Mobile app development"),
  ux: b("UI/UX design"),
  graphic: b("Graphic design"),
  marketing: b("Digital marketing"),
  data: b("Data analysis"),
  communication: b("Communication"),
  office: b("Microsoft Office"),
  business: b("Business & management"),
  writing: b("Writing & content creation"),
}

export const learningLanguages = {
  bn: b("Bangla"),
  en: b("English"),
  both: b("Both"),
}

export const methods = {
  video: b("Video tutorials"),
  docs: b("Documentation"),
  projects: b("Practical projects"),
  reading: b("Reading / articles"),
  interactive: b("Interactive exercises"),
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
