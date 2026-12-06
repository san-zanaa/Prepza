"use client"

import { useSyncExternalStore } from "react"
import {
  decodeDraft,
  decodePlan,
  draftKey,
  storageKey,
  type Draft,
  type SavedPlan,
} from "@/lib/career-guide/storage"

interface Snapshot {
  ready: boolean
  failed: boolean
  plan: SavedPlan | null
  draft: Draft | null
}

const server: Snapshot = {
  ready: false,
  failed: false,
  plan: null,
  draft: null,
}
let snapshot = server
let previousPlan: string | null = null
let previousDraft: string | null = null
let memoryPlan = false
let memoryDraft = false
const listeners = new Set<() => void>()

function getSnapshot() {
  try {
    const nextPlan = localStorage.getItem(storageKey)
    const nextDraft = localStorage.getItem(draftKey)
    if (
      !snapshot.ready ||
      nextPlan !== previousPlan ||
      nextDraft !== previousDraft
    ) {
      snapshot = {
        ready: true,
        failed: memoryPlan || memoryDraft,
        plan: memoryPlan ? snapshot.plan : decodePlan(nextPlan),
        draft: memoryDraft ? snapshot.draft : decodeDraft(nextDraft),
      }
      previousPlan = nextPlan
      previousDraft = nextDraft
    }
  } catch {
    if (!snapshot.failed || !snapshot.ready)
      snapshot = { ...snapshot, ready: true, failed: true }
  }
  return snapshot
}

function emit() {
  listeners.forEach((listener) => listener())
}

function onStorage(event: StorageEvent) {
  if (event.key === storageKey || event.key === draftKey || event.key === null)
    emit()
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
    if (!listeners.size) window.removeEventListener("storage", onStorage)
  }
}

function write(key: string, value: object | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function saveDraft(draft: Draft | null) {
  getSnapshot()
  memoryDraft = !write(draftKey, draft ? { version: 1, ...draft } : null)
  const next = memoryDraft
    ? previousDraft
    : draft
      ? JSON.stringify({ version: 1, ...draft })
      : null
  previousDraft = next
  snapshot = { ...snapshot, draft, failed: memoryPlan || memoryDraft }
  emit()
}

export function updatePlan(
  change: (current: SavedPlan | null) => SavedPlan | null
) {
  const current = getSnapshot().plan
  const plan = change(current)
  if (plan === current) return
  memoryPlan = !write(storageKey, plan)
  if (!memoryPlan) previousPlan = plan ? JSON.stringify(plan) : null
  snapshot = { ...snapshot, plan, failed: memoryPlan || memoryDraft }
  emit()
}

export function useCareerGuide() {
  return useSyncExternalStore(subscribe, getSnapshot, () => server)
}
