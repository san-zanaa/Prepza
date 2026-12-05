"use client"

import { useSyncExternalStore } from "react"

const eventName = "prepza:study-storage"
const memory = new Map<string, string>()
const serverSnapshot = () => ""

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener)
  window.addEventListener(eventName, listener)
  return () => {
    window.removeEventListener("storage", listener)
    window.removeEventListener(eventName, listener)
  }
}

export function readStudyValue(key: string): string {
  const fallback = memory.get(key)
  if (fallback !== undefined) return fallback
  try {
    return localStorage.getItem(key) ?? ""
  } catch {
    return ""
  }
}

export function writeStudyValue(key: string, value: object | null) {
  const raw = value ? JSON.stringify(value) : ""
  try {
    if (value) localStorage.setItem(key, raw)
    else localStorage.removeItem(key)
    memory.delete(key)
  } catch {
    memory.set(key, raw)
  }
  window.dispatchEvent(new Event(eventName))
}

export function useStudyValue(key: string) {
  return useSyncExternalStore(
    subscribe,
    () => readStudyValue(key),
    serverSnapshot
  )
}

export async function withStudyLock<T>(
  key: string,
  action: () => T | Promise<T>
): Promise<T> {
  // Serializes writes across tabs on browsers that support Web Locks.
  return navigator.locks ? navigator.locks.request(key, action) : action()
}

export const studyTimerLock = (userId: string) => "prepza:study-timer:" + userId
