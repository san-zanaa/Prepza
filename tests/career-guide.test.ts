import assert from "node:assert/strict"
import test from "node:test"

import { sampleAssessment } from "../data/career-guide/assessment.ts"
import { careers } from "../data/career-guide/catalog.ts"
import { getInterviews } from "../data/career-guide/interviews.ts"
import {
  buildRoadmap,
  hasCurriculum,
  progress,
} from "../lib/career-guide/roadmap.ts"
import {
  decodeDraft,
  decodePlan,
  emptyProgress,
  toggleId,
  validation,
  type SavedPlan,
} from "../lib/career-guide/storage.ts"

test("all 38 predefined careers have bilingual six-month plans; 15 have specialist material", () => {
  assert.equal(careers.length, 38)
  assert.equal(careers.filter((career) => hasCurriculum(career.id)).length, 15)
  const dedicatedStartingPoints = new Set<string>()
  for (const career of careers) {
    const roadmap = buildRoadmap({ ...sampleAssessment, career: career.id })
    const tasks = roadmap.months.flatMap((month) => month.weekly)
    assert.equal(roadmap.months.length, 6)
    assert.equal(new Set(tasks.map((task) => task.id)).size, 24)
    for (const month of roadmap.months) {
      assert.equal(month.weekly.length, 4)
      assert.equal(month.weekly.at(-1)?.category, "project")
      for (const task of month.weekly) {
        assert.ok(
          task.title.en &&
            task.title.bn &&
            task.description.en &&
            task.description.bn
        )
      }
    }
    assert.ok(roadmap.skills.length >= 12)
    if (!roadmap.dedicated) continue
    dedicatedStartingPoints.add(roadmap.months[0].title.en)
    const questions = getInterviews(roadmap.career)
    assert.equal(new Set(questions.map((question) => question.id)).size, 18)
    assert.equal(
      questions.filter((question) => question.category !== "hr").length,
      15
    )
    assert.equal(
      new Set(questions.map((question) => question.title.en)).size,
      18
    )
    assert.equal(new Set(questions.map((question) => question.level)).size, 3)
    assert.ok(
      questions.every(
        ({ answer, explanation, title }) =>
          answer.bn && explanation.bn && title.bn
      )
    )
  }
  assert.equal(dedicatedStartingPoints.size, 15)
})

test("sequence, exercises, workload and resources reflect the assessment", () => {
  const baseline = buildRoadmap(sampleAssessment)
  assert.equal(baseline.months[0].objectives[0].en, "Semantic HTML")
  const intermediate = buildRoadmap({
    ...sampleAssessment,
    career: "fullstack",
    level: "intermediate",
  })
  assert.equal(intermediate.months[0].title.en, "Client and API contracts")
  assert.ok(
    intermediate.months.some(
      (month) => month.title.en === "Cross-layer reliability"
    )
  )
  assert.ok(
    intermediate.months.every(
      (month) => month.title.en !== "Web application foundations"
    )
  )
  const marketing = buildRoadmap({
    ...sampleAssessment,
    career: "marketing",
    minutes: 15,
    days: 1,
  })
  assert.equal(marketing.months[0].title.en, "Audience and offers")
  assert.equal(marketing.weeklyMinutes, 15)
  assert.ok(
    marketing.months.every((month) =>
      month.weekly.every(({ minutes, extra }) => minutes <= 15 && !extra)
    )
  )
  const skilled = buildRoadmap({ ...sampleAssessment, skills: ["web"] })
  assert.equal(skilled.months[0].weekly[0].category, "reviewTask")
  const bangla = buildRoadmap({
    ...sampleAssessment,
    language: "bn",
    education: "hsc",
    methods: ["video"],
  })
  assert.equal(bangla.resources[0].language, "bn")
  assert.notEqual(bangla.context.en, baseline.context.en)
  assert.notEqual(bangla.languagePractice.bn, baseline.languagePractice.bn)
  assert.match(bangla.months[0].weekly[0].description.en, /Watch/)
})

test("custom careers get a highlighted general plan and invalid fields give actionable validation", () => {
  const custom = {
    ...sampleAssessment,
    career: "custom",
    customCareer: "Urban Planner",
  }
  const roadmap = buildRoadmap(custom)
  assert.equal(roadmap.career.title.bn, "Urban Planner")
  assert.equal(roadmap.dedicated, false)
  assert.equal(
    validation({ ...custom, customCareer: "  " }, "target"),
    "requiredCareer"
  )
  assert.equal(
    validation({ ...custom, year: "20a7" }, "academic"),
    "invalidYear"
  )
  assert.equal(validation({ ...custom, year: "২০২৫" }, "academic"), undefined)
  assert.equal(
    validation({ ...custom, level: "" }, "experience"),
    "requiredLevel"
  )
})

test("saved plan restoration validates progress and recovers corrupt or outdated data", () => {
  const roadmap = buildRoadmap(sampleAssessment)
  const plan: SavedPlan = {
    version: 1,
    id: "sample",
    profile: sampleAssessment,
    roadmap,
    ...emptyProgress(),
    month: 3,
    completed: ["m1w1"],
    learned: ["m1s1"],
    practiced: ["case-0-concept"],
  }
  assert.deepEqual(decodePlan(JSON.stringify(plan)), plan)
  const corrupted = decodePlan(
    JSON.stringify({
      ...plan,
      roadmap: {},
      month: -1,
      completed: ["m1w1", "m1w1", "wrong"],
    })
  )
  assert.deepEqual(corrupted?.roadmap, roadmap)
  assert.deepEqual(corrupted?.completed, ["m1w1"])
  assert.equal(corrupted?.month, 0)
  assert.equal(decodePlan("broken JSON"), null)
  assert.equal(decodePlan(JSON.stringify({ ...plan, version: 2 })), null)
  assert.equal(
    decodeDraft(JSON.stringify({ version: 1, profile: {}, step: 4 }))?.step,
    0
  )
  assert.equal(
    decodeDraft(
      JSON.stringify({ version: 1, profile: sampleAssessment, step: 3 })
    )?.step,
    3
  )
})

test("marking and undoing progress calculate directly from known unique tasks", () => {
  const marked = toggleId(toggleId([], "a", true), "a", true)
  assert.deepEqual(marked, ["a"])
  assert.deepEqual(progress(["a", "b", "c", "d"], [...marked, "unknown"]), {
    count: 1,
    total: 4,
    percent: 25,
  })
  assert.deepEqual(progress(["a"], toggleId(marked, "a", false)), {
    count: 0,
    total: 1,
    percent: 0,
  })
  assert.equal(progress([], []).percent, 0)
})
