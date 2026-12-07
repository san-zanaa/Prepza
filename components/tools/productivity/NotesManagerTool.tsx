"use client"

import { useMemo, useState } from "react"
import { Plus, Search, Pin, Star, Archive, ArchiveRestore, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useProductivity, updateProductivity, uid, nowISO } from "@/lib/productivity/store"
import type { Note } from "@/lib/productivity/types"
import { analyzeText } from "@/lib/productivity-extras/text"
import { Chip, Empty, Panel, Shell, TextInput } from "./shared"

export function NotesManagerTool() {
  const data = useProductivity()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [sort, setSort] = useState<"updated"|"created">("updated")
  const [showArchived, setShowArchived] = useState(false)

  const categories = useMemo(()=>Array.from(new Set(data.notes.map(n=>n.category).filter(Boolean))).sort(),[data.notes])
  const notes = useMemo(()=>{
    let items = data.notes.filter(n=>showArchived ? n.archived : !n.archived)
    if (q.trim()) { const term=q.toLowerCase(); items=items.filter(n=>`${n.title} ${n.content} ${n.tags.join(" ")} ${n.category}`.toLowerCase().includes(term)) }
    if (categoryFilter !== "all") items = items.filter(n=>n.category===categoryFilter)
    items = [...items].sort((a,b)=>{ const ap=a.pinned?1:0, bp=b.pinned?1:0; if(bp!==ap) return bp-ap; const da=sort==="updated"?a.updatedAt:a.createdAt; const db=sort==="updated"?b.updatedAt:b.createdAt; return db.localeCompare(da) })
    return items
  },[data.notes,q,categoryFilter,sort,showArchived])

  const selected = data.notes.find(n=>n.id===selectedId) ?? notes[0] ?? null
  const currentId = selected?.id ?? null

  function createNote(){
    const t=nowISO()
    const note: Note = { id: uid("note"), title:"Untitled note", content:"", category:"", tags:[], pinned:false, favorite:false, archived:false, createdAt:t, updatedAt:t }
    updateProductivity((d)=>{ d.notes.unshift(note) })
    setSelectedId(note.id)
  }
  function patch(id:string, patch: Partial<Note>){
    updateProductivity((d)=>{ d.notes=d.notes.map(n=>n.id===id?{...n,...patch,updatedAt:nowISO()}:n) })
  }
  function remove(id:string){
    updateProductivity((d)=>{ d.notes=d.notes.filter(n=>n.id!==id) })
    if(selectedId===id) setSelectedId(null)
  }
  function insertFormatting(before:string, after:string=""){
    if(!selected) return
    const el = document.getElementById("note-content") as HTMLTextAreaElement | null
    const start = el?.selectionStart ?? selected.content.length
    const end = el?.selectionEnd ?? selected.content.length
    const next = selected.content.slice(0,start) + before + selected.content.slice(start,end) + after + selected.content.slice(end)
    patch(selected.id,{content:next})
    requestAnimationFrame(()=>{ el?.focus(); const pos = start + before.length + (end-start) + after.length; el?.setSelectionRange(pos,pos) })
  }

  const stats = selected ? analyzeText(selected.content) : null

  return (
    <Shell title="Notes Manager" description="Write and organize notes in a clean workspace. Your notes are saved locally in your browser." action={<Button onClick={createNote}><Plus className="size-4"/>New note</Button>}>
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Panel className="space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="Search notes..." className="min-h-10 pl-9" />
          </div>
          <div className="flex gap-2">
            <select value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)} className="min-h-9 flex-1 rounded-lg border border-border bg-background px-2 text-sm">
              <option value="all">All categories</option>
              {categories.map(c=><option key={c} value={c}>{c}</option>)}
            </select>
            <select value={sort} onChange={(e)=>setSort(e.target.value as "updated"|"created")} className="min-h-9 rounded-lg border border-border bg-background px-2 text-sm">
              <option value="updated">Updated</option>
              <option value="created">Created</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-muted-foreground"><input type="checkbox" checked={showArchived} onChange={(e)=>setShowArchived(e.target.checked)} className="size-4 accent-[var(--primary)]" />Show archived</label>

          <div className="space-y-2 max-h-[60vh] overflow-auto pr-1">
            {notes.length===0 ? <p className="py-6 text-center text-sm text-muted-foreground">No notes found.</p> : notes.map((n)=>(
              <button key={n.id} type="button" onClick={()=>setSelectedId(n.id)} className={`w-full rounded-lg border p-3 text-left transition-colors ${currentId===n.id?"border-primary bg-primary/5":"border-border bg-background hover:border-primary/40"}`}>
                <div className="flex items-center gap-2">
                  {n.pinned && <Pin className="size-3.5 text-primary" />}
                  <p className="truncate text-sm font-medium text-foreground">{n.title || "Untitled note"}</p>
                </div>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{n.content || "No content yet"}</p>
                <div className="mt-2 flex flex-wrap gap-1">{n.category && <Chip>{n.category}</Chip>}{n.favorite && <Chip tone="amber">Favorite</Chip>}</div>
              </button>
            ))}
          </div>
        </Panel>

        <Panel className="min-w-0">
          {!selected ? <Empty title="No note selected" description="Create a new note or select one from the list." /> : (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex-1">
                  <input value={selected.title} onChange={(e)=>patch(selected.id,{title:e.target.value})} placeholder="Note title" className="w-full bg-transparent text-xl font-semibold text-foreground outline-none placeholder:text-muted-foreground" />
                  <p className="mt-1 text-xs text-muted-foreground">Created {new Date(selected.createdAt).toLocaleString()} · Updated {new Date(selected.updatedAt).toLocaleString()}</p>
                </div>
                <div className="flex flex-wrap gap-1">
                  <Button variant="ghost" size="icon" aria-label="Pin" onClick={()=>patch(selected.id,{pinned:!selected.pinned})}><Pin className={`size-4 ${selected.pinned?"text-primary":""}`} /></Button>
                  <Button variant="ghost" size="icon" aria-label="Favorite" onClick={()=>patch(selected.id,{favorite:!selected.favorite})}><Star className={`size-4 ${selected.favorite?"fill-amber-400 text-amber-400":""}`} /></Button>
                  <Button variant="ghost" size="icon" aria-label="Archive" onClick={()=>patch(selected.id,{archived:!selected.archived})}>{selected.archived?<ArchiveRestore className="size-4"/>:<Archive className="size-4"/>}</Button>
                  <Button variant="ghost" size="icon" aria-label="Delete" className="text-destructive hover:text-destructive" onClick={()=>remove(selected.id)}><Trash2 className="size-4"/></Button>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5"><span className="text-sm font-medium">Category</span><TextInput value={selected.category} onChange={(e)=>patch(selected.id,{category:e.target.value})} placeholder="e.g. Personal" /></label>
                <label className="grid gap-1.5"><span className="text-sm font-medium">Tags (comma separated)</span><TextInput value={selected.tags.join(", ")} onChange={(e)=>patch(selected.id,{tags:e.target.value.split(",").map(s=>s.trim()).filter(Boolean)})} placeholder="study, ideas" /></label>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={()=>insertFormatting("**","**")}>Bold</Button>
                <Button type="button" variant="outline" size="sm" onClick={()=>insertFormatting("_","_")}>Italic</Button>
                <Button type="button" variant="outline" size="sm" onClick={()=>insertFormatting("- ")}>List item</Button>
                <Button type="button" variant="outline" size="sm" onClick={()=>insertFormatting("# ")}>Heading</Button>
              </div>

              <textarea id="note-content" value={selected.content} onChange={(e)=>patch(selected.id,{content:e.target.value})} rows={16} placeholder="Write your note here..." className="min-h-[320px] w-full rounded-xl border border-border bg-background px-4 py-3 text-sm leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15" />

              <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                <span>Words: {stats?.words ?? 0}</span>
                <span>Characters: {stats?.characters ?? 0}</span>
                <span>{selected.archived ? "Archived" : "Active"}</span>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </Shell>
  )
}
