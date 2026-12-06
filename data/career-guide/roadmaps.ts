import { bilingual, type Bilingual } from "./catalog.ts"

export type Milestone = {
  title: Bilingual
  topics: [Bilingual, Bilingual, Bilingual]
  project: Bilingual
}

export function curriculum(rows: string): Milestone[] {
  return rows
    .trim()
    .split("\n")
    .map((row) => {
      const [title, first, second, third, project] = row
        .split(";")
        .map((cell) => {
          const [en, bn] = cell.split("|")
          return bilingual(en, bn)
        })
      return { title, topics: [first, second, third], project }
    })
}

const technicalRoadmaps = {
  frontend: curriculum(`
Web foundations|ওয়েবের ভিত্তি;Semantic HTML|Semantic HTML;Responsive CSS|রেসপনসিভ CSS;Keyboard navigation|কিবোর্ড নেভিগেশন;Build a campus event landing page|ক্যাম্পাস ইভেন্টের ল্যান্ডিং পেজ বানান
Browser interactions|ব্রাউজার ইন্টারঅ্যাকশন;JavaScript functions|JavaScript ফাংশন;DOM events|DOM ইভেন্ট;Form validation|ফর্ম ভ্যালিডেশন;Build an event registration form|ইভেন্ট নিবন্ধন ফর্ম বানান
Working with APIs|API নিয়ে কাজ;Modern JavaScript modules|আধুনিক JavaScript মডিউল;Fetch and async states|Fetch ও async স্টেট;Git workflow|Git ওয়ার্কফ্লো;Build an event list with loading and retry states|লোডিং ও রিট্রাইসহ ইভেন্ট তালিকা বানান
React interfaces|React ইন্টারফেস;Components and props|কম্পোনেন্ট ও প্রপস;State and hooks|স্টেট ও হুক;Routing and filters|রাউটিং ও ফিল্টার;Build a searchable event dashboard|সার্চযোগ্য ইভেন্ট ড্যাশবোর্ড বানান
Next.js application|Next.js অ্যাপ;App Router|App Router;Server and Client Components|Server ও Client Components;Data integration|ডেটা ইন্টিগ্রেশন;Build an event details route backed by sample data|নমুনা ডেটাভিত্তিক ইভেন্ট ডিটেইলস রুট বানান
Release and portfolio|রিলিজ ও পোর্টফোলিও;TypeScript props|TypeScript প্রপস;Performance measurement|পারফরম্যান্স পরিমাপ;Deployment checks|ডিপ্লয়মেন্ট যাচাই;Publish a responsive event site with a README|README-সহ রেসপনসিভ ইভেন্ট সাইট প্রকাশ করুন
`),
  backend: curriculum(`
Server foundations|সার্ভারের ভিত্তি;Node.js modules|Node.js মডিউল;HTTP semantics|HTTP সেম্যান্টিকস;Express routing|Express রাউটিং;Build a book catalogue API|বইয়ের ক্যাটালগ API বানান
Relational modeling|রিলেশনাল মডেলিং;SQL joins|SQL জয়েন;Foreign keys|ফরেন কি;Transactions|ট্রানজ্যাকশন;Model books, members and loans|বই, সদস্য ও ঋণের মডেল বানান
API contracts|API কন্ট্রাক্ট;Input validation|ইনপুট যাচাই;Pagination|পেজিনেশন;Structured error responses|কাঠামোবদ্ধ এরর রেসপন্স;Add a searchable loan endpoint|সার্চযোগ্য ঋণ এন্ডপয়েন্ট যোগ করুন
Authentication and permissions|অথেন্টিকেশন ও অনুমতি;Session management|সেশন ব্যবস্থাপনা;Role authorization|ভূমিকা অনুযায়ী অনুমতি;Credential handling|ক্রেডেনশিয়াল ব্যবস্থাপনা;Separate librarian and borrower permissions|লাইব্রেরিয়ান ও ঋণগ্রহীতার অনুমতি আলাদা করুন
Reliability|নির্ভরযোগ্যতা;Integration tests|ইন্টিগ্রেশন টেস্ট;Database constraints|ডেটাবেস কনস্ট্রেইন্ট;Structured logging|কাঠামোবদ্ধ লগিং;Test two requests for the same available book|একই বইয়ের জন্য দুটি অনুরোধ পরীক্ষা করুন
Production delivery|প্রোডাকশন ডেলিভারি;Migrations|মাইগ্রেশন;Health checks|হেলথ চেক;Rollback planning|রোলব্যাক পরিকল্পনা;Deploy a demonstration API and write a runbook|ডেমো API ডিপ্লয় করে পরিচালনার নথি লিখুন
`),
  fullstack: curriculum(`
Web application foundations|ওয়েব অ্যাপের ভিত্তি;HTML forms|HTML ফর্ম;JavaScript events|JavaScript ইভেন্ট;HTTP requests|HTTP অনুরোধ;Prototype a tutor search page|টিউটর সার্চের প্রোটোটাইপ বানান
Client and API contracts|ক্লায়েন্ট ও API কন্ট্রাক্ট;React state|React স্টেট;Express routes|Express রুট;Schema validation|স্কিমা যাচাই;Connect tutor listings to a real endpoint|টিউটর তালিকা এন্ডপয়েন্টে যুক্ত করুন
Database and booking|ডেটাবেস ও বুকিং;Relational modeling|রিলেশনাল মডেলিং;SQL transactions|SQL ট্রানজ্যাকশন;Concurrent booking rules|একযোগে বুকিংয়ের নিয়ম;Prevent overlapping tutor bookings|একই সময়ের একাধিক বুকিং ঠেকান
Identity and permissions|পরিচয় ও অনুমতি;Session lifecycle|সেশন লাইফসাইকেল;Ownership checks|মালিকানা যাচাই;Accessible error recovery|অ্যাক্সেসযোগ্য এরর রিকভারি;Build separate student and tutor workflows|শিক্ষার্থী ও টিউটরের আলাদা ওয়ার্কফ্লো বানান
Integration and performance|ইন্টিগ্রেশন ও পারফরম্যান্স;End-to-end tests|এন্ড-টু-এন্ড টেস্ট;Query indexes|কোয়েরি ইনডেক্স;Response caching|রেসপন্স ক্যাশিং;Test a booking from search to cancellation|সার্চ থেকে বাতিল পর্যন্ত বুকিং পরীক্ষা করুন
Deployment and operations|ডিপ্লয়মেন্ট ও পরিচালনা;Environment configuration|এনভায়রনমেন্ট কনফিগারেশন;Database migrations|ডেটাবেস মাইগ্রেশন;Monitoring and rollback|মনিটরিং ও রোলব্যাক;Release a demo with seeded data and a runbook|নমুনা ডেটা ও পরিচালনার নথিসহ ডেমো রিলিজ করুন
`),
  react: curriculum(`
React building blocks|React-এর ভিত্তি;JSX|JSX;Props and composition|প্রপস ও কম্পোজিশন;List keys|লিস্ট কি;Build a reusable study card list|পুনর্ব্যবহারযোগ্য স্টাডি কার্ডের তালিকা বানান
State design|স্টেট ডিজাইন;Controlled inputs|কন্ট্রোল্ড ইনপুট;Derived state|ডিরাইভড স্টেট;Reducer actions|রিডিউসার অ্যাকশন;Build a study filter and editor|স্টাডি ফিল্টার ও এডিটর বানান
Async interfaces|অ্যাসিঙ্ক ইন্টারফেস;Effect cleanup|ইফেক্ট ক্লিনআপ;Request states|রিকোয়েস্ট স্টেট;Error recovery|এরর রিকভারি;Load tasks with retry and cancellation|রিট্রাই ও বাতিলের সুবিধাসহ টাস্ক লোড করুন
Navigation and testing|নেভিগেশন ও টেস্টিং;Route parameters|রুট প্যারামিটার;Accessible forms|অ্যাক্সেসযোগ্য ফর্ম;Interaction tests|ইন্টারঅ্যাকশন টেস্ট;Test an edit flow using the keyboard|কিবোর্ড দিয়ে এডিট ফ্লো পরীক্ষা করুন
Maintainability|রক্ষণাবেক্ষণ;Custom hooks|কাস্টম হুক;TypeScript unions|TypeScript ইউনিয়ন;Context boundaries|কনটেক্সট বাউন্ডারি;Refactor shared planner behavior into hooks|প্ল্যানারের শেয়ার্ড লজিক হুকে নিন
Release and measurement|রিলিজ ও পরিমাপ;React Profiler|React Profiler;Bundle splitting|বান্ডল স্প্লিটিং;Regression checks|রিগ্রেশন যাচাই;Publish the planner with measured improvements|পরিমাপ করা উন্নতিসহ প্ল্যানার প্রকাশ করুন
`),
  next: curriculum(`
App Router foundations|App Router-এর ভিত্তি;File-based routes|ফাইলভিত্তিক রুট;Shared layouts|শেয়ার্ড লেআউট;Dynamic parameters|ডায়নামিক প্যারামিটার;Create directory and detail routes|ডিরেক্টরি ও ডিটেইল রুট বানান
Rendering boundaries|রেন্ডারিং বাউন্ডারি;Server Components|Server Components;Client Components|Client Components;Streaming and Suspense|স্ট্রিমিং ও Suspense;Add server-rendered results and an interactive filter|সার্ভারে ফলাফল রেন্ডার ও ইন্টারঅ্যাকটিভ ফিল্টার যোগ করুন
Data and caching|ডেটা ও ক্যাশিং;Fetch strategy|Fetch কৌশল;Cache invalidation|ক্যাশ ইনভ্যালিডেশন;Error and loading files|এরর ও লোডিং ফাইল;Refresh scholarship entries after edits|এডিটের পর বৃত্তির তথ্য রিফ্রেশ করুন
Mutations and access|মিউটেশন ও অ্যাক্সেস;Server Actions|Server Actions;Route Handlers|Route Handlers;Server-side authorization|সার্ভার-সাইড অনুমতি;Add a restricted scholarship editor|নিয়ন্ত্রিত বৃত্তি এডিটর যোগ করুন
Search and accessibility|সার্চ ও অ্যাক্সেসিবিলিটি;URL search parameters|URL সার্চ প্যারামিটার;Metadata|মেটাডেটা;Keyboard interaction|কিবোর্ড ইন্টারঅ্যাকশন;Build shareable scholarship search results|শেয়ারযোগ্য বৃত্তি সার্চ ফলাফল বানান
Production delivery|প্রোডাকশন ডেলিভারি;Build inspection|বিল্ড যাচাই;Performance measurement|পারফরম্যান্স পরিমাপ;Deployment validation|ডিপ্লয়মেন্ট যাচাই;Deploy and test the directory from a clean browser|ডিরেক্টরি ডিপ্লয় করে নতুন ব্রাউজার সেশনে পরীক্ষা করুন
`),
  mern: curriculum(`
JavaScript and HTTP|JavaScript ও HTTP;JavaScript modules|JavaScript মডিউল;HTTP methods|HTTP মেথড;Express middleware|Express মিডলওয়্যার;Build a books listing endpoint|বইয়ের তালিকার এন্ডপয়েন্ট বানান
MongoDB documents|MongoDB ডকুমেন্ট;Document schemas|ডকুমেন্ট স্কিমা;Embedding and references|এম্বেডিং ও রেফারেন্স;Indexes|ইনডেক্স;Model listings and seller profiles|বিজ্ঞাপন ও বিক্রেতা প্রোফাইল মডেল করুন
React integration|React ইন্টিগ্রেশন;React forms|React ফর্ম;Paginated queries|পেজিনেটেড কোয়েরি;Loading and error states|লোডিং ও এরর স্টেট;Build filterable book browsing|ফিল্টারসহ বই ব্রাউজিং বানান
Account workflows|অ্যাকাউন্ট ওয়ার্কফ্লো;Sessions|সেশন;Ownership authorization|মালিকানা অনুযায়ী অনুমতি;Server validation|সার্ভার যাচাই;Allow sellers to edit their own listings|বিক্রেতাকে নিজের বিজ্ঞাপন এডিট করতে দিন
Consistency and tests|সামঞ্জস্য ও টেস্ট;Atomic updates|অ্যাটমিক আপডেট;Aggregation pipelines|অ্যাগ্রিগেশন পাইপলাইন;API integration tests|API ইন্টিগ্রেশন টেস্ট;Test competing requests to reserve one listing|একই বিজ্ঞাপন বুক করার একাধিক অনুরোধ পরীক্ষা করুন
Release and maintenance|রিলিজ ও রক্ষণাবেক্ষণ;Environment settings|এনভায়রনমেন্ট সেটিংস;Seed data|সিড ডেটা;Logging and health checks|লগিং ও হেলথ চেক;Deploy a demo marketplace with sample users|নমুনা ব্যবহারকারীসহ ডেমো মার্কেটপ্লেস ডিপ্লয় করুন
`),
  flutter: curriculum(`
Dart and widgets|Dart ও উইজেট;Dart types|Dart টাইপ;Widget composition|উইজেট কম্পোজিশন;Layout constraints|লেআউট কনস্ট্রেইন্ট;Build a daily expenses screen|দৈনিক খরচের স্ক্রিন বানান
Interaction and navigation|ইন্টারঅ্যাকশন ও নেভিগেশন;Stateful widgets|স্টেটফুল উইজেট;Form validation|ফর্ম যাচাই;Navigation routes|নেভিগেশন রুট;Add a validated expense form|যাচাইসহ খরচের ফর্ম যোগ করুন
Local data|লোকাল ডেটা;Data models|ডেটা মডেল;Local persistence|লোকাল পারসিস্টেন্স;Repository isolation|রিপোজিটরি আলাদা রাখা;Save and retrieve expenses offline|অফলাইনে খরচ সংরক্ষণ ও দেখান
Async and accessibility|অ্যাসিঙ্ক ও অ্যাক্সেসিবিলিটি;Futures and streams|Futures ও streams;Async state|অ্যাসিঙ্ক স্টেট;Semantics and text scale|সেম্যান্টিকস ও টেক্সট স্কেল;Add useful loading and empty states|লোডিং ও খালি অবস্থার বার্তা যোগ করুন
Quality on devices|ডিভাইসে মান যাচাই;Widget tests|উইজেট টেস্ট;Integration testing|ইন্টিগ্রেশন টেস্ট;Device profiling|ডিভাইস প্রোফাইলিং;Verify large text and offline edits on a device|ডিভাইসে বড় লেখা ও অফলাইন এডিট পরীক্ষা করুন
Release preparation|রিলিজ প্রস্তুতি;App signing concepts|অ্যাপ সাইনিংয়ের ধারণা;Release builds|রিলিজ বিল্ড;Crash reproduction notes|ক্র্যাশ পুনরুৎপাদনের নোট;Package the tracker and record a short demo|ট্র্যাকার প্যাকেজ করে ছোট ডেমো রেকর্ড করুন
`),
}

export { technicalRoadmaps }
