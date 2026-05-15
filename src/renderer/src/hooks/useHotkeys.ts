import { useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'
import type { SplitFilter } from '@/store/useStore'
import type { Folder, Thread } from '@/types'

const PREFIX_TIMEOUT = 1200
const SPLIT_ORDER: SplitFilter[] = ['all', 'important', 'team', 'news', 'social', 'updates']

type S = ReturnType<typeof useStore.getState>

function currentThread(s: S): Thread | undefined {
  const id = s.openThreadId ?? s.selectedId
  return s.threads.find((t) => t.id === id)
}

function cycleSplit(s: S, dir: number): void {
  if (s.folder !== 'inbox' || s.query) return
  const idx = SPLIT_ORDER.indexOf(s.split)
  const next = SPLIT_ORDER[(idx + dir + SPLIT_ORDER.length) % SPLIT_ORDER.length]
  s.setSplit(next)
}

/**
 * Global keyboard layer. Mirrors Superhuman's keyboard-first model: every
 * action has a single-key binding, `g` is a navigation prefix, and Cmd+K
 * opens the command palette. Bindings are suppressed while typing in a field
 * (except Escape / Cmd+Enter / Cmd+K).
 */
export function useHotkeys(): void {
  const gPending = useRef(false)
  const gTimer = useRef<number | null>(null)

  useEffect(() => {
    function clearG(): void {
      gPending.current = false
      if (gTimer.current) window.clearTimeout(gTimer.current)
      gTimer.current = null
    }

    function onKey(e: KeyboardEvent): void {
      const s = useStore.getState()
      const mod = e.metaKey || e.ctrlKey
      const el = e.target as HTMLElement | null
      const typing =
        !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)

      // Command palette — available from anywhere.
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        s.setCommandPalette(!s.commandPaletteOpen)
        return
      }

      // Composer owns the keyboard while open.
      if (s.composer) {
        if (mod && e.key === 'Enter') {
          e.preventDefault()
          void s.sendComposer()
        } else if (e.key === 'Escape') {
          e.preventDefault()
          void s.saveDraft()
        }
        return
      }

      if (s.commandPaletteOpen) {
        if (e.key === 'Escape') s.setCommandPalette(false)
        return
      }
      if (s.helpOpen) {
        if (e.key === 'Escape' || e.key === '?') s.setHelp(false)
        return
      }
      if (s.snoozeTargetId) {
        if (e.key === 'Escape') s.setSnoozeTarget(null)
        return
      }
      if (s.labelMenuId) {
        if (e.key === 'Escape') s.setLabelMenu(null)
        return
      }

      if (s.searchActive || typing) {
        if (e.key === 'Escape') {
          e.preventDefault()
          s.endSearch()
          el?.blur()
        } else if (e.key === 'Enter' && s.searchActive) {
          e.preventDefault()
          el?.blur()
        }
        return
      }

      // Second key of a `g` navigation chord.
      if (gPending.current) {
        const map: Record<string, Folder> = {
          i: 'inbox',
          s: 'starred',
          u: 'snoozed',
          t: 'sent',
          d: 'drafts',
          e: 'done'
        }
        const folder = map[e.key.toLowerCase()]
        clearG()
        if (folder) {
          e.preventDefault()
          s.setFolder(folder)
        }
        return
      }

      switch (e.key) {
        case 'g':
          gPending.current = true
          gTimer.current = window.setTimeout(clearG, PREFIX_TIMEOUT)
          break
        case 'j':
          e.preventDefault()
          s.moveCursor(1)
          break
        case 'k':
          e.preventDefault()
          s.moveCursor(-1)
          break
        case 'G':
          s.cursorEdge('bottom')
          break
        case 'Enter':
        case 'o':
          e.preventDefault()
          s.openSelected()
          break
        case 'Escape':
        case 'u':
          if (s.openThreadId) s.closeThread()
          break
        case 'e':
          e.preventDefault()
          s.archive()
          break
        case '#':
          s.trash()
          break
        case '!':
          s.markSpam()
          break
        case 'c':
          e.preventDefault()
          s.openComposer('compose')
          break
        case 'r': {
          const t = currentThread(s)
          if (t) s.openComposer('reply', t)
          break
        }
        case 'R': {
          const t = currentThread(s)
          if (t) s.openComposer('replyAll', t)
          break
        }
        case 'f': {
          const t = currentThread(s)
          if (t) s.openComposer('forward', t)
          break
        }
        case 'h': {
          const id = s.openThreadId ?? s.selectedId
          if (id) s.setSnoozeTarget(id)
          break
        }
        case 'l': {
          const id = s.openThreadId ?? s.selectedId
          if (id) s.setLabelMenu(id)
          break
        }
        case 's':
          s.toggleStar()
          break
        case 'p':
          s.togglePin()
          break
        case 'U':
          s.toggleUnread()
          break
        case '/':
          e.preventDefault()
          s.beginSearch()
          break
        case '?':
          s.setHelp(true)
          break
        case '[':
          cycleSplit(s, -1)
          break
        case ']':
          cycleSplit(s, 1)
          break
        default:
          break
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])
}
