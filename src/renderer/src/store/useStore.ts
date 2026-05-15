import { create } from 'zustand'
import type { Folder, Message, Snippet, SplitId, Thread } from '@/types'
import { gmail } from '@/services/gmailService'
import { LABELS, ME, SNIPPETS, contact } from '@/data/mockData'

export type ComposerMode = 'compose' | 'reply' | 'replyAll' | 'forward'
export type SplitFilter = SplitId | 'all'

export interface ComposerDraft {
  mode: ComposerMode
  to: string
  cc: string
  bcc: string
  subject: string
  body: string
  threadId: string | null
  showCc: boolean
  /** Double opt-in intro mode — recipients are bcc'd on send. */
  instantIntro: boolean
}

export interface Toast {
  id: string
  message: string
  tone: 'default' | 'success' | 'danger'
  actionLabel?: string
  onAction?: () => void
}

export interface AppState {
  threads: Thread[]
  loading: boolean
  folder: Folder
  split: SplitFilter
  query: string
  searchActive: boolean
  selectedId: string | null
  openThreadId: string | null
  composer: ComposerDraft | null
  commandPaletteOpen: boolean
  helpOpen: boolean
  snoozeTargetId: string | null
  labelMenuId: string | null
  toasts: Toast[]
  snippets: Snippet[]

  load: () => Promise<void>
  setFolder: (folder: Folder) => void
  setSplit: (split: SplitFilter) => void
  setQuery: (query: string) => void
  beginSearch: () => void
  endSearch: () => void

  moveCursor: (delta: number) => void
  cursorEdge: (edge: 'top' | 'bottom') => void
  select: (id: string) => void
  openThread: (id: string) => void
  openSelected: () => void
  closeThread: () => void

  archive: (id?: string) => void
  trash: (id?: string) => void
  markSpam: (id?: string) => void
  toggleStar: (id?: string) => void
  toggleUnread: (id?: string) => void
  togglePin: (id?: string) => void
  snooze: (id: string, untilIso: string, label: string) => void
  unsnooze: (id: string) => void
  applyLabel: (id: string, labelId: string) => void

  openComposer: (mode: ComposerMode, thread?: Thread) => void
  updateComposer: (patch: Partial<ComposerDraft>) => void
  closeComposer: () => void
  insertSnippet: (snippetId: string) => void
  sendComposer: () => Promise<void>
  saveDraft: () => Promise<void>

  setCommandPalette: (open: boolean) => void
  setHelp: (open: boolean) => void
  setSnoozeTarget: (id: string | null) => void
  setLabelMenu: (id: string | null) => void

  pushToast: (toast: Omit<Toast, 'id'>) => void
  dismissToast: (id: string) => void
}

let toastSeq = 0
let threadSeq = 0
let msgSeq = 0

export function isSnoozed(t: Thread): boolean {
  return t.snoozedUntil != null
}

function matchesQuery(t: Thread, q: string): boolean {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  const haystack = [
    t.subject,
    t.snippet,
    ...t.participants.flatMap((p) => [p.name, p.email]),
    ...t.messages.map((m) => m.bodyText),
    ...t.labels.map((id) => LABELS.find((l) => l.id === id)?.name ?? '')
  ]
    .join(' ')
    .toLowerCase()
  return needle.split(/\s+/).every((word) => haystack.includes(word))
}

/** The ordered list of threads currently shown in the list pane. */
export function selectVisible(s: AppState): Thread[] {
  let list = s.threads

  if (s.query.trim()) {
    list = list.filter((t) => matchesQuery(t, s.query))
  } else {
    list = list.filter((t) => {
      const snoozed = isSnoozed(t)
      switch (s.folder) {
        case 'inbox':
          return t.folder === 'inbox' && !snoozed
        case 'starred':
          return t.starred && t.folder !== 'trash' && t.folder !== 'spam'
        case 'snoozed':
          return snoozed
        case 'sent':
          return t.folder === 'sent'
        case 'drafts':
          return t.folder === 'drafts'
        case 'done':
          return t.folder === 'done'
        case 'spam':
          return t.folder === 'spam'
        case 'trash':
          return t.folder === 'trash'
        default:
          return false
      }
    })
    if (s.folder === 'inbox' && s.split !== 'all') {
      list = list.filter((t) => t.split === s.split)
    }
  }

  return [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime()
  })
}

function nextIdAfterRemoval(visible: Thread[], removedId: string): string | null {
  const idx = visible.findIndex((t) => t.id === removedId)
  if (idx === -1) return visible[0]?.id ?? null
  return visible[idx + 1]?.id ?? visible[idx - 1]?.id ?? null
}

export const useStore = create<AppState>((set, get) => {
  /** Apply a change to one thread and return the unmodified previous copy. */
  function mutate(id: string, fn: (t: Thread) => Thread): Thread | null {
    let prev: Thread | null = null
    set((s) => ({
      threads: s.threads.map((t) => {
        if (t.id !== id) return t
        prev = t
        return fn(t)
      })
    }))
    return prev
  }

  function restore(prev: Thread): void {
    set((s) => ({ threads: s.threads.map((t) => (t.id === prev.id ? prev : t)) }))
  }

  function targetId(explicit?: string): string | null {
    return explicit ?? get().openThreadId ?? get().selectedId
  }

  /** Move the cursor (and the open thread, if any) off a thread being removed. */
  function advancePast(id: string): void {
    const next = nextIdAfterRemoval(selectVisible(get()), id)
    set((s) => ({
      selectedId: next,
      openThreadId: s.openThreadId === id ? next : s.openThreadId
    }))
  }

  function markRead(id: string): void {
    mutate(id, (t) => ({
      ...t,
      unread: false,
      messages: t.messages.map((m) => ({ ...m, unread: false }))
    }))
  }

  function pushToast(toast: Omit<Toast, 'id'>): void {
    const id = `toast-${++toastSeq}`
    set((s) => ({ toasts: [...s.toasts, { ...toast, id }] }))
    setTimeout(() => get().dismissToast(id), 6000)
  }

  /** After a list-shape change, keep the cursor pointed at something valid. */
  function reconcileCursor(): void {
    const visible = selectVisible(get())
    const { selectedId } = get()
    if (visible.length === 0) {
      set({ selectedId: null })
    } else if (!selectedId || !visible.some((t) => t.id === selectedId)) {
      set({ selectedId: visible[0].id })
    }
  }

  return {
    threads: [],
    loading: true,
    folder: 'inbox',
    split: 'all',
    query: '',
    searchActive: false,
    selectedId: null,
    openThreadId: null,
    composer: null,
    commandPaletteOpen: false,
    helpOpen: false,
    snoozeTargetId: null,
    labelMenuId: null,
    toasts: [],
    snippets: SNIPPETS,

    load: async () => {
      set({ loading: true })
      const threads = await gmail.fetchThreads()
      set({ threads, loading: false })
      reconcileCursor()
    },

    setFolder: (folder) => {
      set({ folder, query: '', searchActive: false, openThreadId: null })
      reconcileCursor()
    },

    setSplit: (split) => {
      set({ split, openThreadId: null })
      reconcileCursor()
    },

    setQuery: (query) => {
      set({ query })
      reconcileCursor()
    },

    beginSearch: () => set({ searchActive: true, openThreadId: null }),
    endSearch: () => {
      set({ searchActive: false, query: '' })
      reconcileCursor()
    },

    moveCursor: (delta) => {
      const visible = selectVisible(get())
      if (visible.length === 0) return
      const { selectedId, openThreadId } = get()
      const idx = Math.max(0, visible.findIndex((t) => t.id === selectedId))
      const nextIdx = Math.min(visible.length - 1, Math.max(0, idx + delta))
      const nextId = visible[nextIdx].id
      set({ selectedId: nextId })
      if (openThreadId) {
        set({ openThreadId: nextId })
        markRead(nextId)
      }
    },

    cursorEdge: (edge) => {
      const visible = selectVisible(get())
      if (visible.length === 0) return
      const nextId = edge === 'top' ? visible[0].id : visible[visible.length - 1].id
      set({ selectedId: nextId })
      if (get().openThreadId) {
        set({ openThreadId: nextId })
        markRead(nextId)
      }
    },

    select: (id) => set({ selectedId: id }),

    openThread: (id) => {
      set({ openThreadId: id, selectedId: id })
      markRead(id)
    },

    openSelected: () => {
      const id = get().selectedId
      if (id) get().openThread(id)
    },

    closeThread: () => set({ openThreadId: null }),

    archive: (id) => {
      const tid = targetId(id)
      if (!tid) return
      advancePast(tid)
      const prev = mutate(tid, (t) => ({ ...t, folder: 'done', snoozedUntil: null }))
      if (prev) {
        pushToast({
          message: 'Marked done',
          tone: 'success',
          actionLabel: 'Undo',
          onAction: () => {
            restore(prev)
            reconcileCursor()
          }
        })
      }
    },

    trash: (id) => {
      const tid = targetId(id)
      if (!tid) return
      advancePast(tid)
      const prev = mutate(tid, (t) => ({ ...t, folder: 'trash', snoozedUntil: null }))
      if (prev) {
        pushToast({
          message: 'Moved to Trash',
          tone: 'danger',
          actionLabel: 'Undo',
          onAction: () => {
            restore(prev)
            reconcileCursor()
          }
        })
      }
    },

    markSpam: (id) => {
      const tid = targetId(id)
      if (!tid) return
      advancePast(tid)
      const prev = mutate(tid, (t) => ({ ...t, folder: 'spam', snoozedUntil: null }))
      if (prev) {
        pushToast({
          message: 'Reported as spam',
          tone: 'danger',
          actionLabel: 'Undo',
          onAction: () => {
            restore(prev)
            reconcileCursor()
          }
        })
      }
    },

    toggleStar: (id) => {
      const tid = targetId(id)
      if (!tid) return
      mutate(tid, (t) => ({ ...t, starred: !t.starred }))
    },

    toggleUnread: (id) => {
      const tid = targetId(id)
      if (!tid) return
      mutate(tid, (t) => {
        const unread = !t.unread
        return { ...t, unread, messages: t.messages.map((m) => ({ ...m, unread })) }
      })
    },

    togglePin: (id) => {
      const tid = targetId(id)
      if (!tid) return
      mutate(tid, (t) => ({ ...t, pinned: !t.pinned }))
    },

    snooze: (id, untilIso, label) => {
      advancePast(id)
      mutate(id, (t) => ({ ...t, snoozedUntil: untilIso }))
      set({ snoozeTargetId: null })
      pushToast({ message: `Snoozed until ${label}`, tone: 'default' })
    },

    unsnooze: (id) => {
      mutate(id, (t) => ({ ...t, snoozedUntil: null }))
      set({ snoozeTargetId: null })
      reconcileCursor()
      pushToast({ message: 'Removed from Snoozed', tone: 'default' })
    },

    applyLabel: (id, labelId) => {
      mutate(id, (t) => ({
        ...t,
        labels: t.labels.includes(labelId)
          ? t.labels.filter((l) => l !== labelId)
          : [...t.labels, labelId]
      }))
      set({ labelMenuId: null })
    },

    openComposer: (mode, thread) => {
      if (mode === 'compose' || !thread) {
        set({
          composer: {
            mode: 'compose',
            to: '',
            cc: '',
            bcc: '',
            subject: '',
            body: '',
            threadId: null,
            showCc: false,
            instantIntro: false
          }
        })
        return
      }
      const last = thread.messages[thread.messages.length - 1]
      const others = thread.participants.filter((p) => p.email !== ME.email)
      const quoted = `\n\n\n———\nOn ${new Date(last.date).toLocaleString()}, ${last.from.name} wrote:\n${last.bodyText
        .split('\n')
        .map((l) => `> ${l}`)
        .join('\n')}`
      set({
        composer: {
          mode,
          to:
            mode === 'forward'
              ? ''
              : mode === 'replyAll'
                ? others.map((p) => p.email).join(', ')
                : last.from.email,
          cc: mode === 'replyAll' ? last.cc.map((p) => p.email).join(', ') : '',
          bcc: '',
          subject:
            (mode === 'forward' ? 'Fwd: ' : thread.subject.startsWith('Re:') ? '' : 'Re: ') +
            thread.subject,
          body: mode === 'forward' ? quoted : quoted,
          threadId: thread.id,
          showCc: mode === 'replyAll' && last.cc.length > 0,
          instantIntro: false
        }
      })
    },

    updateComposer: (patch) =>
      set((s) => (s.composer ? { composer: { ...s.composer, ...patch } } : {})),

    closeComposer: () => set({ composer: null }),

    insertSnippet: (snippetId) => {
      const snippet = get().snippets.find((sn) => sn.id === snippetId)
      const composer = get().composer
      if (!snippet || !composer) return
      set({
        composer: {
          ...composer,
          subject: composer.subject || snippet.subject,
          body: composer.body ? `${snippet.body}\n${composer.body}` : snippet.body
        }
      })
    },

    sendComposer: async () => {
      const draft = get().composer
      if (!draft) return
      const recipients = draft.to
        .split(',')
        .map((r) => r.trim())
        .filter(Boolean)
      if (recipients.length === 0) {
        pushToast({ message: 'Add at least one recipient', tone: 'danger' })
        return
      }
      set({ composer: null })
      await gmail.sendMessage({
        to: draft.instantIntro ? [] : recipients,
        cc: draft.cc.split(',').map((r) => r.trim()).filter(Boolean),
        bcc: draft.instantIntro
          ? recipients
          : draft.bcc.split(',').map((r) => r.trim()).filter(Boolean),
        subject: draft.subject,
        body: draft.body,
        inReplyToThreadId: draft.threadId ?? undefined
      })

      const newMessage: Message = {
        id: `m-sent-${++msgSeq}`,
        threadId: draft.threadId ?? `t-new-${threadSeq}`,
        from: ME,
        to: recipients.map((email) => contact(email.split('@')[0], email)),
        cc: [],
        date: new Date().toISOString(),
        bodyHtml: draft.body
          .split('\n\n')
          .map((para) => `<p>${para.replace(/\n/g, '<br/>')}</p>`)
          .join(''),
        bodyText: draft.body,
        attachments: [],
        unread: false
      }

      if (draft.threadId) {
        mutate(draft.threadId, (t) => ({
          ...t,
          messages: [...t.messages, newMessage],
          lastDate: newMessage.date,
          snippet: draft.body.slice(0, 120)
        }))
      } else {
        const id = `t-new-${++threadSeq}`
        set((s) => ({
          threads: [
            {
              id,
              subject: draft.subject || '(no subject)',
              participants: [ME, ...newMessage.to],
              messages: [{ ...newMessage, threadId: id }],
              snippet: draft.body.slice(0, 120),
              lastDate: newMessage.date,
              unread: false,
              starred: false,
              pinned: false,
              labels: [],
              split: 'important',
              folder: 'sent',
              snoozedUntil: null,
              readReceipt: { openedAt: null, openCount: 0, device: '', location: '' },
              attachmentsCount: 0
            },
            ...s.threads
          ]
        }))
      }
      pushToast({
        message: draft.instantIntro ? 'Intro sent — recipients bcc’d' : 'Message sent',
        tone: 'success'
      })
    },

    saveDraft: async () => {
      const draft = get().composer
      if (!draft) return
      set({ composer: null })
      await gmail.saveDraft({
        to: draft.to.split(',').map((r) => r.trim()).filter(Boolean),
        cc: [],
        bcc: [],
        subject: draft.subject,
        body: draft.body
      })
      pushToast({ message: 'Draft saved', tone: 'default' })
    },

    setCommandPalette: (open) => set({ commandPaletteOpen: open }),
    setHelp: (open) => set({ helpOpen: open }),
    setSnoozeTarget: (id) => set({ snoozeTargetId: id }),
    setLabelMenu: (id) => set({ labelMenuId: id }),

    pushToast,
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }))
  }
})
