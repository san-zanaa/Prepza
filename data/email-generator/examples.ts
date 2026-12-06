import type { Category, EmailValues, Style } from "./schema.ts"

interface Example {
  label:
    | "exampleFrontend"
    | "exampleEngineer"
    | "exampleMarketing"
    | "exampleSoftware"
    | "exampleDigital"
    | "personal"
    | "sick"
    | "academic"
    | "exampleTwoDays"
    | "exampleWorkload"
  style: Style
  values: EmailValues
  banglaValues?: EmailValues
}

export const examples: Record<Category, Example[]> = {
  job: [
    {
      label: "exampleFrontend",
      style: "formal",
      values: {
        position: "Frontend Developer",
        skills: "accessible HTML, responsive CSS, and JavaScript",
      },
      banglaValues: { skills: "অ্যাক্সেসযোগ্য HTML, রেসপনসিভ CSS ও JavaScript" },
    },
    {
      label: "exampleEngineer",
      style: "formal",
      values: {
        position: "Junior Software Engineer",
        skills: "TypeScript, Git, and writing unit tests",
      },
      banglaValues: { skills: "TypeScript, Git ও ইউনিট টেস্ট লেখা" },
    },
    {
      label: "exampleMarketing",
      style: "formal",
      values: {
        position: "Marketing Executive",
        skills: "campaign planning and performance reporting",
      },
      banglaValues: { skills: "ক্যাম্পেইন পরিকল্পনা ও পারফরম্যান্স রিপোর্টিং" },
    },
  ],
  internship: [
    {
      label: "exampleSoftware",
      style: "formal",
      values: {
        position: "Software Development",
        skills: "Python, Git, and debugging",
      },
      banglaValues: { skills: "Python, Git ও ডিবাগিং" },
    },
    {
      label: "exampleDigital",
      style: "formal",
      values: {
        position: "Digital Marketing",
        skills: "content planning and spreadsheet analysis",
      },
      banglaValues: { skills: "কনটেন্ট পরিকল্পনা ও স্প্রেডশিট বিশ্লেষণ" },
    },
  ],
  leave: [
    { label: "personal", style: "short", values: { leaveType: "personal" } },
    { label: "sick", style: "short", values: { leaveType: "sick" } },
    { label: "academic", style: "formal", values: { leaveType: "academic" } },
  ],
  extension: [
    {
      label: "exampleTwoDays",
      style: "formal",
      values: { original: "2027-04-12", requested: "2027-04-14" },
    },
    {
      label: "exampleWorkload",
      style: "formal",
      values: { reason: "Several course deadlines fall in the same week" },
      banglaValues: { reason: "একই সপ্তাহে কয়েকটি কোর্সের কাজ জমা দিতে হবে" },
    },
  ],
}
