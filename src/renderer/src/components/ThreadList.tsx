import { useEffect, useRef } from 'react'
import { useStore, selectVisible } from '@/store/useStore'
import type { Folder } from '@/types'
import { ThreadRow } from './ThreadRow'
import { SplitTabs } from './SplitTabs'
import { EmptyState } from './EmptyState'
import type { IconName } from './Icons'

const FOLDER_META: Record<Folder, { title: string; icon: IconName; emptyHint: string }> = {
  inbox: { title: 'Inbox', icon: 'inbox', emptyHint: 'Inbox zero. Beautifully done.' },
  starred: { title: 'Starred', icon: 'star', emptyHint: 'Star a conversation to keep it close.' },
  snoozed: { title: 'Snoozed', icon: 'clock', emptyHint: 'Nothing snoozed. Press H on a thread to set a reminder.' },
  sent: { title: 'Sent', icon: 'send', emptyHint: 'Messages you send will appear here.' },
  drafts: { title: 'Drafts', icon: 'draft', emptyHint: 'No drafts in progress.' },
  done: { title: 'Done', icon: 'done', emptyHint: 'Archived conversations land here.' },
  spam: { title: 'Spam', icon: 'spam', emptyHint: 'No spam. Squeaky clean.' },
  trash: { title: 'Trash', icon: 'trash', emptyHint: 'Trash is empty.' }
}

export function ThreadList(): JSX.Element {
  const list = useStore(selectVisible)
  const loading = useStore((s) => s.loading)
  const folder = useStore((s) => s.folder)
  const query = useStore((s) => s.query)
  const selectedId = useStore((s) => s.selectedId)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!selectedId) return
    const el = scrollRef.current?.querySelector(`[data-id="${selectedId}"]`)
    el?.scrollIntoView({ block: 'nearest' })
  }, [selectedId, list.length])

  const meta = FOLDER_META[folder]
  const searching = query.trim().length > 0

  return (
    <section className="list-pane">
      <div className="list-header">
        <h2>{searching ? 'Search' : meta.title}</h2>
        <span className="list-header-count">
          {searching
            ? `${list.length} result${list.length === 1 ? '' : 's'}`
            : list.length > 0 && `${list.length}`}
        </span>
      </div>

      {folder === 'inbox' && !searching && <SplitTabs />}

      <div className="list-scroll" ref={scrollRef}>
        {loading ? (
          <div className="skeleton-list">
            {Array.from({ length: 7 }).map((_, i) => (
              <div className="skeleton-row" key={i}>
                <span className="skeleton-avatar" />
                <span className="skeleton-lines">
                  <span className="skeleton-line w-60" />
                  <span className="skeleton-line w-90" />
                </span>
              </div>
            ))}
          </div>
        ) : list.length === 0 ? (
          <EmptyState
            icon={searching ? 'search' : meta.icon}
            title={searching ? 'No matches' : 'All clear'}
            hint={searching ? 'Try a different search term.' : meta.emptyHint}
          />
        ) : (
          list.map((thread) => (
            <ThreadRow key={thread.id} thread={thread} selected={thread.id === selectedId} />
          ))
        )}
      </div>
    </section>
  )
}
