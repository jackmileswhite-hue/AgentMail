import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@/store/useStore'
import type { Folder } from '@/types'
import { Icon, type IconName } from './Icons'

interface Command {
  id: string
  title: string
  section: string
  icon: IconName
  hint?: string
  run: () => void
}

function buildCommands(): Command[] {
  const s = useStore.getState()
  const targetId = s.openThreadId ?? s.selectedId
  const thread = s.threads.find((t) => t.id === targetId)
  const cmds: Command[] = []

  cmds.push({
    id: 'compose',
    title: 'Compose new message',
    section: 'Actions',
    icon: 'compose',
    hint: 'C',
    run: () => s.openComposer('compose')
  })

  if (thread) {
    cmds.push(
      { id: 'reply', title: 'Reply', section: 'Actions', icon: 'reply', hint: 'R', run: () => s.openComposer('reply', thread) },
      { id: 'reply-all', title: 'Reply all', section: 'Actions', icon: 'reply-all', hint: '⇧R', run: () => s.openComposer('replyAll', thread) },
      { id: 'forward', title: 'Forward', section: 'Actions', icon: 'forward', hint: 'F', run: () => s.openComposer('forward', thread) },
      { id: 'done', title: 'Mark done', section: 'Actions', icon: 'done', hint: 'E', run: () => s.archive(targetId!) },
      { id: 'snooze', title: 'Snooze…', section: 'Actions', icon: 'clock', hint: 'H', run: () => s.setSnoozeTarget(targetId!) },
      { id: 'star', title: thread.starred ? 'Remove star' : 'Star', section: 'Actions', icon: 'star', hint: 'S', run: () => s.toggleStar(targetId!) },
      { id: 'pin', title: thread.pinned ? 'Unpin' : 'Pin to top', section: 'Actions', icon: 'pin', hint: 'P', run: () => s.togglePin(targetId!) },
      { id: 'unread', title: thread.unread ? 'Mark read' : 'Mark unread', section: 'Actions', icon: 'eye', hint: '⇧U', run: () => s.toggleUnread(targetId!) },
      { id: 'label', title: 'Label…', section: 'Actions', icon: 'tag', hint: 'L', run: () => s.setLabelMenu(targetId!) },
      { id: 'trash', title: 'Move to Trash', section: 'Actions', icon: 'trash', hint: '⇧3', run: () => s.trash(targetId!) },
      { id: 'spam', title: 'Report spam', section: 'Actions', icon: 'spam', hint: '⇧1', run: () => s.markSpam(targetId!) }
    )
  }

  const folders: { id: Folder; label: string; icon: IconName; hint: string }[] = [
    { id: 'inbox', label: 'Inbox', icon: 'inbox', hint: 'G I' },
    { id: 'starred', label: 'Starred', icon: 'star', hint: 'G S' },
    { id: 'snoozed', label: 'Snoozed', icon: 'clock', hint: 'G U' },
    { id: 'sent', label: 'Sent', icon: 'send', hint: 'G T' },
    { id: 'drafts', label: 'Drafts', icon: 'draft', hint: 'G D' },
    { id: 'done', label: 'Done', icon: 'done', hint: 'G E' },
    { id: 'spam', label: 'Spam', icon: 'spam', hint: '' },
    { id: 'trash', label: 'Trash', icon: 'trash', hint: '' }
  ]
  for (const f of folders) {
    cmds.push({
      id: `go-${f.id}`,
      title: `Go to ${f.label}`,
      section: 'Navigate',
      icon: f.icon,
      hint: f.hint,
      run: () => s.setFolder(f.id)
    })
  }

  cmds.push(
    { id: 'help', title: 'Keyboard shortcuts', section: 'App', icon: 'sparkle', hint: '?', run: () => s.setHelp(true) },
    { id: 'search', title: 'Search all mail', section: 'App', icon: 'search', hint: '/', run: () => s.beginSearch() }
  )
  return cmds
}

export function CommandPalette(): JSX.Element | null {
  const open = useStore((s) => s.commandPaletteOpen)
  const setOpen = useStore((s) => s.setCommandPalette)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActive(0)
      inputRef.current?.focus()
    }
  }, [open])

  const results = useMemo(() => {
    if (!open) return []
    const all = buildCommands()
    const q = query.trim().toLowerCase()
    if (!q) return all
    return all.filter((c) => c.title.toLowerCase().includes(q) || c.section.toLowerCase().includes(q))
  }, [open, query])

  if (!open) return null

  const clamped = Math.min(active, Math.max(0, results.length - 1))

  function execute(index: number): void {
    const cmd = results[index]
    if (!cmd) return
    setOpen(false)
    cmd.run()
  }

  function onKeyDown(e: React.KeyboardEvent): void {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(results.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      execute(clamped)
    }
  }

  let lastSection = ''

  return (
    <div className="overlay overlay-top" onMouseDown={() => setOpen(false)}>
      <div className="palette" onMouseDown={(e) => e.stopPropagation()}>
        <div className="palette-search">
          <Icon name="sparkle" size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={onKeyDown}
            placeholder="Type a command…"
            spellCheck={false}
          />
          <kbd>esc</kbd>
        </div>
        <div className="palette-results">
          {results.length === 0 && <div className="palette-empty">No commands found</div>}
          {results.map((cmd, i) => {
            const header = cmd.section !== lastSection ? cmd.section : null
            lastSection = cmd.section
            return (
              <div key={cmd.id}>
                {header && <div className="palette-section">{header}</div>}
                <button
                  className={`palette-item ${i === clamped ? 'palette-item-active' : ''}`}
                  onMouseMove={() => setActive(i)}
                  onClick={() => execute(i)}
                >
                  <Icon name={cmd.icon} size={16} />
                  <span className="palette-item-title">{cmd.title}</span>
                  {cmd.hint && <kbd>{cmd.hint}</kbd>}
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
