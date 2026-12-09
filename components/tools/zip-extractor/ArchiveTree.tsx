"use client"

import { useEffect, useRef } from "react"
import {
  ChevronDown,
  ChevronRight,
  File as FileIcon,
  FileArchive,
  FileAudio,
  FileCode,
  FileSpreadsheet,
  FileText,
  FileVideo,
  Folder,
  Image as ImageIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import type { TranslationKey } from "@/data/translations"
import type { FileKind } from "@/lib/zip"
import type {
  ArchiveEntry,
  ArchiveFolder,
  ArchiveVisibility,
} from "@/lib/zip-extractor"

const KIND_ICONS: Record<FileKind, LucideIcon> = {
  folder: Folder,
  pdf: FileText,
  image: ImageIcon,
  text: FileText,
  document: FileText,
  sheet: FileSpreadsheet,
  audio: FileAudio,
  video: FileVideo,
  archive: FileArchive,
  code: FileCode,
  file: FileIcon,
}

/** Checkbox that can also render the mixed state of a partly selected folder. */
function TreeCheckbox({
  checked,
  indeterminate,
  disabled,
  label,
  onChange,
}: {
  checked: boolean
  indeterminate: boolean
  disabled: boolean
  label: string
  onChange: () => void
}) {
  const box = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (box.current) box.current.indeterminate = indeterminate
  }, [indeterminate, checked])

  return (
    <input
      ref={box}
      type="checkbox"
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onChange={onChange}
      className="size-4 shrink-0 accent-primary focus-visible:outline-2 focus-visible:outline-ring"
    />
  )
}

/** Icon for a file category, shared with the extraction results list. */
export function kindIcon(kind: FileKind): LucideIcon {
  return KIND_ICONS[kind]
}

export interface ArchiveTreeProps {
  root: ArchiveFolder
  visible: ArchiveVisibility
  collapsed: ReadonlySet<string>
  selected: ReadonlySet<number>
  /** Files this tool can actually decompress; the rest cannot be selected. */
  extractable: ReadonlySet<number>
  disabled: boolean
  /** While a search is running the tree stays open so matches stay visible. */
  searching: boolean
  t: (key: TranslationKey) => string
  text: (value: number) => string
  sizeLabel: (bytes: number) => string
  kindLabel: (kind: FileKind) => string
  onToggleFile: (id: number) => void
  onToggleFolder: (path: string) => void
  onToggleSubtree: (folder: ArchiveFolder) => void
}

/** The archive preview: a nested list of folders and files with selection. */
export function ArchiveTree(props: ArchiveTreeProps) {
  const { root } = props
  return (
    <ul className="space-y-0.5">
      {root.folders.map((folder) => (
        <FolderNode key={folder.path} folder={folder} depth={0} {...props} />
      ))}
      {root.files.map((entry) => (
        <FileNode key={entry.id} entry={entry} depth={0} {...props} />
      ))}
    </ul>
  )
}

function FolderNode({
  folder,
  depth,
  ...props
}: ArchiveTreeProps & { folder: ArchiveFolder; depth: number }) {
  const {
    visible,
    collapsed,
    selected,
    extractable,
    searching,
    disabled,
    t,
    text,
    sizeLabel,
    onToggleFolder,
    onToggleSubtree,
  } = props

  if (!visible.folders.has(folder.path)) return null
  const open = searching || !collapsed.has(folder.path)
  const selectableIds = folder.fileIds.filter((id) => extractable.has(id))
  const chosen = selectableIds.reduce(
    (count, id) => count + (selected.has(id) ? 1 : 0),
    0
  )
  const checked = selectableIds.length > 0 && chosen === selectableIds.length
  const indeterminate = chosen > 0 && !checked

  return (
    <li>
      <div
        className="flex items-center gap-1.5 rounded-lg py-1.5 pr-2 hover:bg-muted/60"
        style={{ paddingInlineStart: `${8 + depth * 16}px` }}
      >
        <button
          type="button"
          aria-expanded={open}
          aria-label={folder.name}
          onClick={() => onToggleFolder(folder.path)}
          className="grid size-6 shrink-0 place-items-center rounded text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          {open ? (
            <ChevronDown className="size-4" aria-hidden />
          ) : (
            <ChevronRight className="size-4" aria-hidden />
          )}
        </button>
        <TreeCheckbox
          checked={checked}
          indeterminate={indeterminate}
          disabled={disabled || selectableIds.length === 0}
          label={t("zipExtractor.selectFolder").replace("{folder}", folder.path)}
          onChange={() => onToggleSubtree(folder)}
        />
        <Folder className="size-4 shrink-0 text-brand" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm font-medium" title={folder.path}>
          {folder.name}
        </span>
        <Badge className="hidden shrink-0 sm:inline-flex">
          {t("zipExtractor.fileCount").replace(
            "{count}",
            text(folder.fileIds.length)
          )}
        </Badge>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {sizeLabel(folder.size)}
        </span>
      </div>

      {open && (folder.folders.length > 0 || folder.files.length > 0) && (
        <ul className="space-y-0.5">
          {folder.folders.map((child) => (
            <FolderNode
              key={child.path}
              folder={child}
              depth={depth + 1}
              {...props}
            />
          ))}
          {folder.files.map((entry) => (
            <FileNode
              key={entry.id}
              entry={entry}
              depth={depth + 1}
              {...props}
            />
          ))}
        </ul>
      )}
    </li>
  )
}

function FileNode({
  entry,
  depth,
  ...props
}: ArchiveTreeProps & { entry: ArchiveEntry; depth: number }) {
  const { visible, selected, disabled, t, sizeLabel, kindLabel, onToggleFile } =
    props

  if (!visible.files.has(entry.id)) return null
  const Icon = KIND_ICONS[entry.kind]
  const name = entry.path.slice(entry.path.lastIndexOf("/") + 1)

  return (
    <li>
      <div
        className="flex items-center gap-1.5 rounded-lg py-1.5 pr-2 hover:bg-muted/60"
        style={{ paddingInlineStart: `${8 + depth * 16}px` }}
      >
        {/* Keeps the checkbox aligned with the folder rows above. */}
        <span className="grid size-6 shrink-0" aria-hidden />
        <TreeCheckbox
          checked={selected.has(entry.id)}
          indeterminate={false}
          disabled={disabled || !entry.extractable}
          label={t("zipExtractor.selectFile").replace("{file}", entry.path)}
          onChange={() => onToggleFile(entry.id)}
        />
        <Icon className="size-4 shrink-0 text-brand" aria-hidden />
        <span className="min-w-0 flex-1 truncate text-sm" title={entry.path}>
          {name}
        </span>
        {entry.occurrence > 0 && (
          <Badge className="shrink-0">{t("zipExtractor.duplicate")}</Badge>
        )}
        {!entry.extractable && (
          <Badge className="shrink-0">{t("zipExtractor.unsupported")}</Badge>
        )}
        <span className="hidden shrink-0 text-xs text-muted-foreground sm:inline">
          {kindLabel(entry.kind)}
        </span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {sizeLabel(entry.uncompressedSize)}
        </span>
      </div>
    </li>
  )
}
