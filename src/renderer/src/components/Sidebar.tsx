import { useStore, isSnoozed } from '@/store/useStore'
import type { Folder } from '@/types'
import { Icon, type IconName } from './Icons'
import { LABELS } from '@/data/mockData'

const FOLDERS: { id: Folder; label: string; icon: IconName }[] = [
  { id: 'inbox', label: 'Inbox', icon: 'inbox' },
  { id: 'starred', label: 'Starred', icon: 'star' },
  { id: 'snoozed', label: 'Snoozed', icon: 'clock' },
  { id: 'sent', label: 'Sent', icon: 'send' },
  { id: 'drafts', label: 'Drafts', icon: 'draft' },
  { id: 'done', label: 'Done', icon: 'done' },
  { id: 'spam', label: 'Spam', icon: 'spam' },
  { id: 'trash', label: 'Trash', icon: 'trash' }
]

export function Sidebar(): JSX.Element {
  const threads = useStore((s) => s.threads)
  const folder = useStore((s) => s.folder)
  const setFolder = useStore((s) => s.setFolder)
  const openComposer = useStore((s) => s.openComposer)
  const setHelp = useStore((s) => s.setHelp)
  const setCommandPalette = useStore((s) => s.setCommandPalette)
  const setQuery = useStore((s) => s.setQuery)
  const beginSearch = useStore((s) => s.beginSearch)

  function count(id: Folder): number {
    switch (id) {
      case 'inbox':
        return threads.filter((t) => t.folder === 'inbox' && !isSnoozed(t) && t.unread).length
      case 'snoozed':
        return threads.filter(isSnoozed).length
      case 'starred':
        return threads.filter((t) => t.starred && t.folder !== 'trash' && t.folder !== 'spam')
          .length
      default:
        return threads.filter((t) => t.folder === id).length
    }
  }

  return (
    <nav className="sidebar">
      <button className="compose-btn" onClick={() => openComposer('compose')}>
        <Icon name="compose" size={17} />
        <span>Compose</span>
        <kbd>C</kbd>
      </button>

      <div className="nav-section">
        {FOLDERS.map((f) => {
          const n = count(f.id)
          return (
            <button
              key={f.id}
              className={`nav-item ${folder === f.id ? 'nav-item-active' : ''}`}
              onClick={() => setFolder(f.id)}
            >
              <Icon name={f.icon} size={17} />
              <span className="nav-label">{f.label}</span>
              {n > 0 && (
                <span className={`nav-count ${f.id === 'inbox' ? 'nav-count-accent' : ''}`}>
                  {n}
                </span>
              )}
            </button>
          )
        })}
      </div>

      <div className="nav-section">
        <div className="nav-heading">Labels</div>
        {LABELS.map((label) => (
          <button
            key={label.id}
            className="nav-item nav-item-label"
            onClick={() => {
              beginSearch()
              setQuery(label.name)
            }}
          >
            <span className="label-dot" style={{ background: label.color }} />
            <span className="nav-label">{label.name}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <button className="ghost-btn" onClick={() => setCommandPalette(true)}>
          <Icon name="sparkle" size={15} />
          Commands
          <kbd>⌘K</kbd>
        </button>
        <button className="ghost-btn" onClick={() => setHelp(true)}>
          Shortcuts
          <kbd>?</kbd>
        </button>
      </div>
    </nav>
  )
}
