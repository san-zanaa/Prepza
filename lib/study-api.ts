import { apiFetch } from "./api"
import type {
  CreateStudySessionInput,
  PomodoroConfiguration,
  StudyCalendarQuery,
  StudyDay,
  StudyGoal,
  StudySession,
  StudySessionsPage,
  StudySessionsQuery,
  StudySummary,
  StudyTimezoneQuery,
} from "@/types"

const studyPath = "/api/v1/study"

export function getStudySummary({ timezone }: StudyTimezoneQuery = {}) {
  return apiFetch<StudySummary>(`${studyPath}/summary`, { query: { timezone } })
}

export function getStudyCalendar({ from, to, timezone }: StudyCalendarQuery) {
  return apiFetch<StudyDay[]>(`${studyPath}/calendar`, {
    query: { from, to, timezone },
  })
}

export function listStudySessions({
  limit,
  cursor,
  timezone,
}: StudySessionsQuery = {}) {
  return apiFetch<StudySessionsPage>(`${studyPath}/sessions`, {
    query: { limit, cursor, timezone },
  })
}

export function createStudySession(
  body: CreateStudySessionInput,
  { timezone }: StudyTimezoneQuery = {}
) {
  return apiFetch<StudySession>(`${studyPath}/sessions`, {
    method: "POST",
    query: { timezone },
    body,
  })
}

export function getStudyGoal({ timezone }: StudyTimezoneQuery = {}) {
  return apiFetch<StudyGoal>(`${studyPath}/goal`, { query: { timezone } })
}

export function updateStudyGoal(
  body: StudyGoal,
  { timezone }: StudyTimezoneQuery = {}
) {
  return apiFetch<StudyGoal>(`${studyPath}/goal`, {
    method: "PATCH",
    query: { timezone },
    body,
  })
}

export function getPomodoroSettings() {
  return apiFetch<PomodoroConfiguration>(`${studyPath}/pomodoro-settings`)
}

export function updatePomodoroSettings(body: Partial<PomodoroConfiguration>) {
  return apiFetch<PomodoroConfiguration>(`${studyPath}/pomodoro-settings`, {
    method: "PATCH",
    body,
  })
}
