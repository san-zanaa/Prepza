"use client"

import { useSyncExternalStore } from "react"
import { emptyProductivityData, type ProductivityData } from "./types"

const KEY = "prepza:productivity:v1"
const EVENT = "prepza:productivity-storage"

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener)
  window.addEventListener(EVENT, listener)
  return () => {
    window.removeEventListener("storage", listener)
    window.removeEventListener(EVENT, listener)
  }
}

const serverSnapshot = (): ProductivityData => emptyProductivityData()

let cache: { raw: string | null; data: ProductivityData } = { raw: null, data: emptyProductivityData() }

function safeParse(raw: string | null): ProductivityData {
  if (!raw) return emptyProductivityData()
  try {
    const parsed = JSON.parse(raw) as Partial<ProductivityData>
    if (!parsed || typeof parsed !== "object") return emptyProductivityData()
    return {
      version: 1,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      plans: Array.isArray(parsed.plans) ? parsed.plans : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      habitLogs: Array.isArray(parsed.habitLogs) ? parsed.habitLogs : [],
      goals: Array.isArray(parsed.goals) ? parsed.goals : [],
      reminders: Array.isArray(parsed.reminders) ? parsed.reminders : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
    } as ProductivityData
  } catch {
    return emptyProductivityData()
  }
}

export function readProductivity(): ProductivityData {
  let raw: string | null = null
  try { raw = localStorage.getItem(KEY) } catch { raw = null }
  if (cache.raw === raw) return cache.data
  const data = safeParse(raw)
  cache = { raw, data }
  return data
}

export function writeProductivity(data: ProductivityData) {
  const raw = JSON.stringify(data)
  try { localStorage.setItem(KEY, raw) } catch { /* ignore quota */ }
  cache = { raw, data }
  window.dispatchEvent(new Event(EVENT))
}

export function updateProductivity(mutator: (draft: ProductivityData) => ProductivityData | void): ProductivityData {
  const current = readProductivity()
  // structured clone
  const draft: ProductivityData = JSON.parse(JSON.stringify(current))
  const result = mutator(draft)
  const next = (result && typeof result === "object" ? result : draft) as ProductivityData
  writeProductivity(next)
  return next
}

export function useProductivity(): ProductivityData {
  return useSyncExternalStore(subscribe, readProductivity, serverSnapshot)
}

export function uid(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`
}

export function todayISO(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, "0")
  const day = String(d.getDate()).padStart(2, "0")
  return `${y}-${m}-${day}`
}

export function nowISO(): string {
  return new Date().toISOString()
}
