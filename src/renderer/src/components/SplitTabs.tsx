import { useStore, isSnoozed, type SplitFilter } from '@/store/useStore'

const SPLITS: { id: SplitFilter; label: string; color: string }[] = [
  { id: 'all', label: 'All', color: '#9b8cff' },
  { id: 'important', label: 'Important', color: '#ff5c8a' },
  { id: 'team', label: 'Team', color: '#22c1c3' },
  { id: 'news', label: 'News', color: '#ff8a3d' },
  { id: 'social', label: 'Social', color: '#3da5ff' },
  { id: 'updates', label: 'Updates', color: '#36d399' }
]

export function SplitTabs(): JSX.Element {
  const threads = useStore((s) => s.threads)
  const split = useStore((s) => s.split)
  const setSplit = useStore((s) => s.setSplit)

  const inboxThreads = threads.filter((t) => t.folder === 'inbox' && !isSnoozed(t))

  return (
    <div className="split-tabs">
      {SPLITS.map((sp) => {
        const pool = sp.id === 'all' ? inboxThreads : inboxThreads.filter((t) => t.split === sp.id)
        const unread = pool.filter((t) => t.unread).length
        const active = split === sp.id
        return (
          <button
            key={sp.id}
            className={`split-tab ${active ? 'split-tab-active' : ''}`}
            style={active ? { ['--split-color' as string]: sp.color } : undefined}
            onClick={() => setSplit(sp.id)}
          >
            <span className="split-dot" style={{ background: sp.color }} />
            {sp.label}
            {unread > 0 && <span className="split-badge">{unread}</span>}
          </button>
        )
      })}
    </div>
  )
}
