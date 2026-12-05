import { blankCv, type Cv, type CvFields } from "@/lib/cv-builder"
import type { Language } from "@/types"

export function fresherCv(language: Language): Cv {
  const bn = language === "bn"
  const entry = (id: string, fields: CvFields) => ({
    id: `sample-${id}`,
    fields,
  })
  const cv = blankCv(language)

  return {
    ...cv,
    title: bn ? "নমুনা নবীন প্রার্থীর সিভি" : "Sample Fresher CV",
    sample: true,
    personal: {
      fullName: bn ? "সানজানা মাহমুদ" : "Sanzana Mahmud",
      professionalTitle: bn
        ? "কম্পিউটার বিজ্ঞান স্নাতক"
        : "Computer Science Graduate",
      email: "sanzana.mahmud@example.com",
      location: bn ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh",
    },
    summary: bn
      ? "কম্পিউটার বিজ্ঞানে সদ্য স্নাতক। একাডেমিক প্রকল্পে অ্যাক্সেসযোগ্য ওয়েব ইন্টারফেস তৈরি করেছি। সফটওয়্যার উন্নয়নের প্রাথমিক পর্যায়ের পদে কাজ করে ব্যবহারকারীর সমস্যা সমাধান ও দলগত দক্ষতা বাড়াতে চাই।"
      : "Recent computer science graduate with academic project experience building accessible web interfaces. Seeking an entry-level software role where I can solve user problems and grow as part of a development team.",
    sections: {
      ...cv.sections,
      education: [
        entry("ssc", {
          level: "ssc",
          degree: "SSC",
          institution: bn ? "উদয়ন মডেল স্কুল" : "Udayan Model School",
          board: bn ? "ঢাকা বোর্ড" : "Dhaka Board",
          major: bn ? "বিজ্ঞান" : "Science",
          year: "2019",
          resultType: "gpa",
          result: "5.00",
          scale: "5.00",
        }),
        entry("hsc", {
          level: "hsc",
          degree: "HSC",
          institution: bn ? "নবদিগন্ত কলেজ" : "Nabadiganta College",
          board: bn ? "ঢাকা বোর্ড" : "Dhaka Board",
          major: bn ? "বিজ্ঞান" : "Science",
          year: "2021",
          resultType: "gpa",
          result: "4.92",
          scale: "5.00",
        }),
        entry("honors", {
          level: "honors",
          degree: bn
            ? "বিএসসি ইন সিএসই"
            : "BSc in Computer Science and Engineering",
          institution: bn ? "পূর্বদিগন্ত বিশ্ববিদ্যালয়" : "Purbadiganta University",
          major: bn
            ? "কম্পিউটার বিজ্ঞান ও প্রকৌশল"
            : "Computer Science and Engineering",
          year: "2025",
          resultType: "cgpa",
          result: "3.72",
          scale: "4.00",
        }),
      ],
      skills: [
        entry("skill-one", { skill: "JavaScript", category: "technical" }),
        entry("skill-two", { skill: "React, Git", category: "tools" }),
        entry("skill-three", {
          skill: bn
            ? "দলগত কাজ ও ডকুমেন্টেশন"
            : "Collaboration and documentation",
          category: "soft",
        }),
        entry("skill-four", {
          skill: bn ? "বাংলা ও ইংরেজি" : "Bangla and English",
          category: "languages",
        }),
      ],
      projects: [
        entry("project", {
          projectName: bn
            ? "ক্যাম্পাস লাইব্রেরি ক্যাটালগ"
            : "Campus Library Catalogue",
          technologies: "React, CSS",
          start: "2025-01",
          end: "2025-04",
          description: bn
            ? "বই খোঁজার জন্য অনুসন্ধান ও ফিল্টার তৈরি করেছি। কিবোর্ড দিয়ে নেভিগেশন পরীক্ষা করেছি এবং প্রকল্পটি চালানোর নির্দেশনা লিখেছি।"
            : "Built a searchable catalogue and filters for browsing books. Tested keyboard navigation and documented how to run the project.",
        }),
      ],
      experience: [
        entry("internship", {
          jobTitle: bn ? "ফ্রন্টএন্ড ইন্টার্ন" : "Frontend Intern",
          company: bn ? "পদ্মা ডিজিটাল স্টুডিও" : "Padma Digital Studio",
          employment: "internship",
          location: bn ? "ঢাকা" : "Dhaka",
          start: "2025-06",
          end: "2025-08",
          achievements: bn
            ? "ফর্ম যাচাইয়ের বার্তা ও কিবোর্ড ফোকাস উন্নত করেছি।\nপরীক্ষার ধাপ ও পাওয়া সমস্যাগুলো দলের জন্য নথিভুক্ত করেছি।"
            : "Improved form validation messages and keyboard focus states.\nDocumented test steps and findings for the development team.",
        }),
      ],
      references: [
        entry("reference", {
          fullName: bn ? "ফারহানা রহমান" : "Farhana Rahman",
          designation: bn ? "প্রভাষক" : "Lecturer",
          organization: bn ? "পূর্বদিগন্ত বিশ্ববিদ্যালয়" : "Purbadiganta University",
          email: "farhana.rahman@example.com",
          relationship: bn
            ? "একাডেমিক প্রকল্প তত্ত্বাবধায়ক"
            : "Academic project supervisor",
        }),
      ],
    },
  }
}
