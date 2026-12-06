import {
  blankCv,
  type Cv,
  type CvEntry,
  type DocKind,
  type CvFields,
} from "@/lib/cv-builder"
import type { Language } from "@/types"

const entry = (id: string, fields: CvFields): CvEntry => ({
  id: `sample-${id}`,
  fields,
})

const currentEntry = (id: string, fields: CvFields): CvEntry => ({
  id: `sample-${id}`,
  fields,
  current: true,
})

/** Builds a sample document whose sections match the document-type preset. */
function sampleCv(language: Language, docKind: DocKind): Cv {
  return blankCv(language, docKind)
}

/**
 * Fresher / fresh-graduate sample: SSC → HSC → Honors, one internship and one
 * academic project. Used by the CV Builder and the Fresh Graduate CV Maker.
 */
export function fresherCv(language: Language, docKind: DocKind = "cv"): Cv {
  const bn = language === "bn"
  const cv = sampleCv(language, docKind)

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
      ...(docKind === "fresh"
        ? {
            coursework: [
              entry("course-one", { name: bn ? "ডেটা স্ট্রাকচার" : "Data Structures" }),
              entry("course-two", { name: bn ? "ওয়েব প্রযুক্তি" : "Web Technologies" }),
              entry("course-three", { name: bn ? "ডেটাবেস ব্যবস্থাপনা" : "Database Management" }),
            ],
            awards: [
              entry("award", {
                name: bn
                  ? "মেধা তালিকা (সেমিস্টার)"
                  : "Merit position (semester)",
                organization: bn
                  ? "পূর্বদিগন্ত বিশ্ববিদ্যালয়"
                  : "Purbadiganta University",
                year: "2024",
              }),
            ],
          }
        : {}),
    },
  }
}

/** Student sample: academics and activities only — no employment history. */
export function studentCv(language: Language): Cv {
  const bn = language === "bn"
  const cv = sampleCv(language, "student")

  return {
    ...cv,
    title: bn ? "নমুনা ছাত্র সিভি" : "Sample Student CV",
    sample: true,
    personal: {
      fullName: bn ? "আরিফুল ইসলাম" : "Ariful Islam",
      professionalTitle: bn
        ? "কম্পিউটার বিজ্ঞান শিক্ষার্থী"
        : "Computer Science Student",
      email: "ariful.islam@example.com",
      location: bn ? "সিলেট, বাংলাদেশ" : "Sylhet, Bangladesh",
    },
    summary: bn
      ? "তৃতীয় বর্ষের কম্পিউটার বিজ্ঞান শিক্ষার্থী। ওয়েব ও মোবাইল প্রকল্প নিয়ে কাজ করি, একাডেমিক ক্লাবে সক্রিয় এবং ইন্টার্নশিপের সুযোগ খুঁজছি।"
      : "Third-year computer science student who builds web and mobile projects, takes an active role in the department club, and is looking for a first internship.",
    targetPosition: bn ? "সফটওয়্যার ইন্টার্ন" : "Software Intern",
    sections: {
      ...cv.sections,
      education: [
        entry("ssc", {
          level: "ssc",
          degree: "SSC",
          institution: bn ? "জিলা স্কুল" : "Zila School",
          board: bn ? "সিলেট বোর্ড" : "Sylhet Board",
          major: bn ? "বিজ্ঞান" : "Science",
          year: "2021",
          resultType: "gpa",
          result: "5.00",
          scale: "5.00",
        }),
        entry("hsc", {
          level: "hsc",
          degree: "HSC",
          institution: bn ? "সরকারি কলেজ" : "Government College",
          board: bn ? "সিলেট বোর্ড" : "Sylhet Board",
          major: bn ? "বিজ্ঞান" : "Science",
          year: "2023",
          resultType: "gpa",
          result: "4.88",
          scale: "5.00",
        }),
        entry("honors", {
          level: "honors",
          degree: bn
            ? "বিএসসি ইন সিএসই (চলমান)"
            : "BSc in Computer Science and Engineering (ongoing)",
          institution: bn ? "সিলেট প্রকৌশল বিশ্ববিদ্যালয়" : "Sylhet Engineering University",
          major: bn
            ? "কম্পিউটার বিজ্ঞান ও প্রকৌশল"
            : "Computer Science and Engineering",
          year: bn ? "২০২৬ (প্রত্যাশিত)" : "2026 (expected)",
          resultType: "cgpa",
          result: "3.65",
          scale: "4.00",
        }),
      ],
      awards: [
        entry("award-one", {
          name: bn ? "প্রথম বর্ষ ক্রিকেট টুর্নামেন্ট — সেরা খেলোয়াড়"
            : "First-year cricket tournament — player of the match",
          organization: bn ? "বিভাগীয় ক্রীড়া সমিতি" : "Departmental sports committee",
          year: "2024",
        }),
      ],
      projects: [
        entry("project", {
          projectName: bn ? "ক্যান্টিন অর্ডার অ্যাপ" : "Canteen ordering app",
          technologies: "Flutter, Firebase",
          start: "2025-02",
          end: "2025-05",
          description: bn
            ? "ক্লাসের বিরতিতে অর্ডার করার জন্য সহজ অ্যাপ বানিয়েছি। পরীক্ষকদের মতামত দিয়ে তিনবার ইন্টারফেস উন্নত করেছি।"
            : "Built a simple app for ordering food between classes. Reworked the interface three times using tester feedback.",
        }),
      ],
      skills: [
        entry("skill-one", { skill: "Dart, Flutter", category: "technical" }),
        entry("skill-two", { skill: "Git, Figma", category: "tools" }),
        entry("skill-three", {
          skill: bn ? "দলগত কাজ ও উপস্থাপনা" : "Teamwork and presenting",
          category: "soft",
        }),
        entry("skill-four", {
          skill: bn ? "বাংলা ও ইংরেজি" : "Bangla and English",
          category: "languages",
        }),
      ],
      extracurricular: [
        entry("club", {
          name: bn ? "কম্পিউটার ক্লাব সদস্য" : "Member of the computer club",
          organization: bn
            ? "সিলেট প্রকৌশল বিশ্ববিদ্যালয়"
            : "Sylhet Engineering University",
          year: "2024–2026",
          description: bn
            ? "সাপ্তাহিক কোডিং অনুশীলনী পরিচালনা ও নবীন শিক্ষার্থীদের সহায়তা করি।"
            : "Run the weekly coding clinic and help first-year students get started.",
        }),
      ],
      volunteering: [
        entry("volunteer", {
          jobTitle: bn ? "স্বেচ্ছাসেবক" : "Volunteer",
          organization: bn ? "উন্নয়ন সংগঠন" : "Local development organisation",
          start: "2024-01",
          end: "2024-03",
          description: bn
            ? "বার্ষিক রক্তদান শিবিরে নিবন্ধন ও দিকনির্দেশনায় সহায়তা করেছি।"
            : "Helped with registration and wayfinding at the annual blood donation camp.",
        }),
      ],
      certifications: [
        entry("cert", {
          name: bn ? "ওয়েব ডেভেলপমেন্ট ফান্ডামেন্টালস" : "Web Development Fundamentals",
          organization: "freeCodeCamp",
          year: "2024",
        }),
      ],
      languages: [
        entry("lang-one", {
          name: bn ? "বাংলা" : "Bangla",
          proficiency: bn ? "দেশীয়" : "Native",
        }),
        entry("lang-two", {
          name: bn ? "ইংরেজি" : "English",
          proficiency: bn ? "দক্ষ" : "Professional",
        }),
      ],
      references: [
        entry("reference", {
          fullName: bn ? "ড. নাসরিন সুলতানা" : "Dr. Nasrin Sultana",
          designation: bn ? "সহযোগী অধ্যাপক" : "Associate Professor",
          organization: bn
            ? "সিলেট প্রকৌশল বিশ্ববিদ্যালয়"
            : "Sylhet Engineering University",
          relationship: bn
            ? "শ্রেণি পরিচালক"
            : "Class advisor",
        }),
      ],
    },
  }
}

/** Concise, role-targeted resume sample. */
export function resumeSample(language: Language): Cv {
  const bn = language === "bn"
  const cv = sampleCv(language, "resume")

  return {
    ...cv,
    title: bn ? "নমুনা রিজিউম" : "Sample Resume",
    sample: true,
    targetPosition: bn ? "ফ্রন্টএন্ড ডেভেলপার" : "Frontend Developer",
    personal: {
      fullName: bn ? "তানজিলা হক" : "Tanjila Haque",
      professionalTitle: bn ? "ফ্রন্টএন্ড ডেভেলপার" : "Frontend Developer",
      email: "tanjila.haque@example.com",
      phone: bn ? "০১৭০০০০০০০০" : "+880 1700-000000",
      location: bn ? "ঢাকা, বাংলাদেশ" : "Dhaka, Bangladesh",
      linkedin: "https://www.linkedin.com/in/example",
      github: "https://github.com/example",
    },
    summary: bn
      ? "দুই বছরের ওয়েব ইন্টারফেস অভিজ্ঞতাসহ ফ্রন্টএন্ড ডেভেলপার। React ও TypeScript দিয়ে উৎপাদনশীল পণ্য তৈরি করেছি, পাতার লোডিং সময় কমিয়েছি এবং অ্যাক্সেসিবিলিটি পরীক্ষা চালু করেছি।"
      : "Frontend developer with two years of experience building production web interfaces in React and TypeScript. Reduced page load time and introduced accessibility checks across the product.",
    sections: {
      ...cv.sections,
      education: [
        entry("honors", {
          level: "honors",
          degree: bn
            ? "বিএসসি ইন সিএসই"
            : "BSc in Computer Science and Engineering",
          institution: bn ? "পূর্বদিগন্ত বিশ্ববিদ্যালয়" : "Purbadiganta University",
          major: bn
            ? "কম্পিউটার বিজ্ঞান ও প্রকৌশল"
            : "Computer Science and Engineering",
          year: "2022",
          resultType: "cgpa",
          result: "3.68",
          scale: "4.00",
        }),
      ],
      experience: [
        currentEntry("job-one", {
          jobTitle: bn ? "ফ্রন্টএন্ড ডেভেলপার" : "Frontend Developer",
          company: bn ? "নদী টেকনোলজি" : "Nodi Technology",
          employment: "fullTime",
          location: bn ? "ঢাকা (হাইব্রিড)" : "Dhaka (hybrid)",
          start: "2023-02",
          achievements: bn
            ? "কম্পোনেন্ট লাইব্রেরি তৈরি করে ৮টি পণ্যের মধ্যে ডিজাইন সামঞ্জস্য এনেছি।\nপেজ লোডিং সময় ২.৮ সেকেন্ড থেকে ১.৪ সেকেন্ডে কমিয়েছি।"
            : "Built a component library that kept eight product surfaces visually consistent.\nCut page load time from 2.8s to 1.4s by trimming and lazy-loading routes.",
        }),
        entry("job-two", {
          jobTitle: bn ? "ফ্রন্টএন্ড ইন্টার্ন" : "Frontend Intern",
          company: bn ? "পদ্মা ডিজিটাল স্টুডিও" : "Padma Digital Studio",
          employment: "internship",
          location: bn ? "ঢাকা" : "Dhaka",
          start: "2022-06",
          end: "2022-09",
          achievements: bn
            ? "১২টি ল্যান্ডিং পাতা তৈরি ও পরীক্ষা করেছি।\nব্র্যান্ড গাইডলাইন অনুযায়ী ফর্ম ও ত্রুটি-অবস্থার ডিজাইন প্রস্তুত করেছি।"
            : "Shipped twelve landing pages and tested them across browsers.\nDesigned form and error states that matched the brand guidelines.",
        }),
      ],
      projects: [
        entry("project", {
          projectName: bn ? "ক্যাম্পাস লাইব্রেরি ক্যাটালগ" : "Campus Library Catalogue",
          technologies: "React, TypeScript, CSS",
          website: "https://example.com/catalogue",
          start: "2025-01",
          end: "2025-04",
          description: bn
            ? "কিবোর্ড-সম্পূর্ণ অনুসন্ধান ও ফিল্টার তৈরি করেছি, যা ধীর নেটওয়ার্কেও ২ সেকেন্ডের কম সময়ে খোলে।"
            : "Built a keyboard-complete search and filter flow that opens in under two seconds on slow connections.",
        }),
      ],
      skills: [
        entry("skill-one", {
          skill: "React, TypeScript, JavaScript",
          category: "technical",
        }),
        entry("skill-two", {
          skill: "Next.js, Git, Storybook",
          category: "tools",
        }),
        entry("skill-three", {
          skill: bn ? "সমস্যা সমাধান ও দলগত যোগাযোগ" : "Problem solving and written communication",
          category: "soft",
        }),
        entry("skill-four", {
          skill: bn ? "বাংলা ও ইংরেজি" : "Bangla and English",
          category: "languages",
        }),
      ],
      certifications: [
        entry("cert", {
          name: "Meta Front-End Developer",
          organization: "Coursera",
          year: "2023",
        }),
      ],
      awards: [
        entry("award", {
          name: bn ? "মাসিক সেরা কর্মী" : "Employee of the month",
          organization: bn ? "নদী টেকনোলজি" : "Nodi Technology",
          year: "2024",
        }),
      ],
    },
  }
}

/** Returns the sample that matches the requested document type. */
export function sampleCvFor(language: Language, docKind: DocKind): Cv {
  if (docKind === "student") return studentCv(language)
  if (docKind === "resume") return resumeSample(language)
  return fresherCv(language, docKind)
}
