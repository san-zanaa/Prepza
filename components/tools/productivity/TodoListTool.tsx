"use client"

import { useMemo, useState } from "react"
import { CheckCircle2, Circle, Clock, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useProductivity, updateProductivity, uid, todayISO, nowISO } from "@/lib/productivity/store"
import type { Priority, Task } from "@/lib/productivity/types"
import { Chip, Empty, Field, Panel, SelectField, Shell, TextAreaField, TextInput } from "./shared"

const priorities: Priority[] = ["low", "medium", "high"]

function prioTone(p: Priority) { return p === "high" ? "red" : p === "medium" ? "amber" : "muted" as const }

export function TodoListTool() {
  const data = useProductivity()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "pending" | "completed" | "overdue">("all")
  const [sort, setSort] = useState<"due" | "priority" | "created">("due")
  const [editing, setEditing] = useState<Task | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: "", description: "", dueDate: "", dueTime: "", priority: "medium" as Priority, category: "", subtaskText: "" })

  const today = todayISO()

  function resetForm() { setForm({ title: "", description: "", dueDate: "", dueTime: "", priority: "medium", category: "", subtaskText: "" }); setEditing(null); setShowForm(false) }

  function startEdit(t: Task) {
    setEditing(t)
    setForm({ title: t.title, description: t.description, dueDate: t.dueDate, dueTime: t.dueTime, priority: t.priority, category: t.category, subtaskText: "" })
    setShowForm(true)
  }

  function save() {
    const title = form.title.trim()
    if (!title) return
    const now = nowISO()
    updateProductivity((d) => {
      if (editing) {
        d.tasks = d.tasks.map((t) => t.id === editing.id ? { ...t, ...form, title, description: form.description.trim(), category: form.category.trim(), updatedAt: now } : t)
      } else {
        const subtasks = form.subtaskText.split("\n").map((s) => s.trim()).filter(Boolean).map((title) => ({ id: uid("sub"), title, done: false }))
        d.tasks.unshift({ id: uid("task"), title, description: form.description.trim(), dueDate: form.dueDate, dueTime: form.dueTime, priority: form.priority, category: form.category.trim(), subtasks, status: "pending", createdAt: now, updatedAt: now, completedAt: null })
      }
    })
    resetForm()
  }

  function toggle(id: string) {
    updateProductivity((d) => { d.tasks = d.tasks.map((t) => t.id === id ? { ...t, status: t.status === "completed" ? "pending" : "completed", completedAt: t.status === "completed" ? null : nowISO(), updatedAt: nowISO() } : t) })
  }
  function remove(id: string) { updateProductivity((d) => { d.tasks = d.tasks.filter((t) => t.id !== id) }) }
  function toggleSub(taskId: string, subId: string) {
    updateProductivity((d) => { d.tasks = d.tasks.map((t) => t.id === taskId ? { ...t, subtasks: t.subtasks.map((s) => s.id === subId ? { ...s, done: !s.done } : s), updatedAt: nowISO() } : t) })
  }

  const filtered = useMemo(() => {
    let items = data.tasks
    const q = query.trim().toLowerCase()
    if (q) items = items.filter((t) => `${t.title} ${t.description} ${t.category}`.toLowerCase().includes(q))
    if (filter === "pending") items = items.filter((t) => t.status === "pending")
    if (filter === "completed") items = items.filter((t) => t.status === "completed")
    if (filter === "overdue") items = items.filter((t) => t.status === "pending" && t.dueDate && t.dueDate < today)
    const prioRank = { high: 0, medium: 1, low: 2 }
    items = [...items].sort((a, b) => {
      if (sort === "priority") return prioRank[a.priority] - prioRank[b.priority] || a.title.localeCompare(b.title)
      if (sort === "created") return b.createdAt.localeCompare(a.createdAt)
      const ad = a.dueDate || "9999-99-99"; const bd = b.dueDate || "9999-99-99"
      return ad.localeCompare(bd) || a.dueTime.localeCompare(b.dueTime)
    })
    return items
  }, [data.tasks, query, filter, sort, today])

  const todayTasks = filtered.filter((t) => t.dueDate === today && t.status !== "completed")
  const upcoming = filtered.filter((t) => t.dueDate > today && t.status !== "completed")
  const rest = filtered.filter((t) => !(t.dueDate === today && t.status !== "completed") && !(t.dueDate > today && t.status !== "completed"))
  const completedCount = data.tasks.filter((t) => t.status === "completed").length
  const progress = data.tasks.length ? Math.round((completedCount / data.tasks.length) * 100) : 0

  function renderTask(t: Task) {
    const overdue = t.status === "pending" && t.dueDate && t.dueDate < today
    return (
      <div key={t.id} className="rounded-xl border border-border bg-background p-3 sm:p-4">
        <div className="flex items-start gap-3">
          <button type="button" className="mt-0.5 text-muted-foreground hover:text-primary" onClick={() => toggle(t.id)} aria-label={t.status === "completed" ? "Mark pending" : "Mark completed"}>
            {t.status === "completed" ? <CheckCircle2 className="size-5 text-emerald-500" /> : <Circle className="size-5" />}
          </button>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className={`text-sm font-medium ${t.status === "completed" ? "text-muted-foreground line-through" : "text-foreground"}`}>{t.title}</p>
              <Chip tone={prioTone(t.priority)}>{t.priority}</Chip>
              {t.category ? <Chip>{t.category}</Chip> : null}
              {overdue ? <Chip tone="red">Overdue</Chip> : null}
            </div>
            {t.description ? <p className="mt-1 text-sm text-muted-foreground">{t.description}</p> : null}
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              {t.dueDate ? <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{t.dueDate}{t.dueTime ? ` ${t.dueTime}` : ""}</span> : <span>No due date</span>}
              {t.subtasks.length > 0 ? <span>{t.subtasks.filter((s) => s.done).length}/{t.subtasks.length} subtasks</span> : null}
            </div>
            {t.subtasks.length > 0 && (
              <div className="mt-2 space-y-1">
                {t.subtasks.map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <input type="checkbox" checked={s.done} onChange={() => toggleSub(t.id, s.id)} className="size-4 accent-[var(--primary)]" />
                    <span className={s.done ? "line-through" : ""}>{s.title}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1">
            {t.status === "completed" ? <Button type="button" variant="ghost" size="icon" onClick={() => toggle(t.id)} aria-label="Restore"><RotateCcw className="size-4" /></Button> : null}
            <Button type="button" variant="ghost" size="icon" onClick={() => startEdit(t)} aria-label="Edit"><Pencil className="size-4" /></Button>
            <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => remove(t.id)} aria-label="Delete"><Trash2 className="size-4" /></Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Shell title="To-Do List" description="Create tasks, set priorities, and track what you need to get done." action={<Button onClick={() => { resetForm(); setShowForm(true) }}><Plus className="size-4" />Add task</Button>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <Panel className="sm:col-span-1"><p className="text-xs text-muted-foreground">Total tasks</p><p className="mt-1 text-2xl font-semibold">{data.tasks.length}</p></Panel>
        <Panel className="sm:col-span-1"><p className="text-xs text-muted-foreground">Completed</p><p className="mt-1 text-2xl font-semibold text-emerald-600 dark:text-emerald-400">{completedCount}</p></Panel>
        <Panel className="sm:col-span-1"><p className="text-xs text-muted-foreground">Progress</p><p className="mt-1 text-2xl font-semibold">{progress}%</p><div className="mt-2 h-2 rounded-full bg-muted"><div className="h-2 rounded-full bg-primary" style={{ width: `${progress}%` }} /></div></Panel>
      </div>

      {showForm && (
        <Panel className="space-y-4">
          <h2 className="text-sm font-semibold">{editing ? "Edit task" : "New task"}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title"><TextInput value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Task title" /></Field>
            <Field label="Category"><TextInput value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Study" /></Field>
            <Field label="Due date"><TextInput type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></Field>
            <Field label="Due time"><TextInput type="time" value={form.dueTime} onChange={(e) => setForm({ ...form, dueTime: e.target.value })} /></Field>
            <SelectField label="Priority" value={form.priority} onChange={(v) => setForm({ ...form, priority: v as Priority })} options={priorities.map((p) => ({ value: p, label: p.charAt(0).toUpperCase() + p.slice(1) }))} />
          </div>
          <TextAreaField label="Description" value={form.description} onChange={(v) => setForm({ ...form, description: v })} placeholder="Optional details" />
          {!editing && <TextAreaField label="Subtasks (one per line)" value={form.subtaskText} onChange={(v) => setForm({ ...form, subtaskText: v })} placeholder="Read chapter 1&#10;Make notes" />}
          <div className="flex gap-2"><Button onClick={save} disabled={!form.title.trim()}>{editing ? "Save changes" : "Add task"}</Button><Button variant="ghost" onClick={resetForm}>Cancel</Button></div>
        </Panel>
      )}

      <Panel className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tasks..." className="min-h-10 sm:max-w-xs" />
          <div className="flex flex-wrap gap-2">
            {(["all","pending","completed","overdue"] as const).map((f) => <Button key={f} size="sm" variant={filter===f?"default":"outline"} onClick={() => setFilter(f)}>{f.charAt(0).toUpperCase()+f.slice(1)}</Button>)}
          </div>
          <div className="sm:ml-auto">
            <select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="min-h-9 rounded-lg border border-border bg-background px-3 text-sm">
              <option value="due">Sort: Due date</option>
              <option value="priority">Sort: Priority</option>
              <option value="created">Sort: Created</option>
            </select>
          </div>
        </div>

        {filtered.length === 0 ? <Empty title="No tasks found" description="Add a task to get started, or adjust your search/filter." /> : (
          <div className="space-y-4">
            {todayTasks.length > 0 && <div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Today</p>{todayTasks.map(renderTask)}</div>}
            {upcoming.length > 0 && <div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Upcoming</p>{upcoming.map(renderTask)}</div>}
            {rest.length > 0 && <div className="space-y-2"><p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{todayTasks.length||upcoming.length ? "Other" : "Tasks"}</p>{rest.map(renderTask)}</div>}
          </div>
        )}
      </Panel>
    </Shell>
  )
}
