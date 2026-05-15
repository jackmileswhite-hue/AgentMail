import { useStore } from '@/store/useStore'
import { LABELS } from '@/data/mockData'
import { formatRelative } from '@/lib/format'
import { MessageCard } from './MessageCard'
import { EmptyState } from './EmptyState'
import { Icon, type IconName } from './Icons'

function ToolbarButton({
  icon,
  label,
  hotkey,
  active,
  tone,
  onClick
}: {
  icon: IconName
  label: string
  hotkey?: string
  active?: boolean
  tone?: 'danger'
  onClick: () => void
}): JSX.Element {
  return (
    <button
      className={`tool-btn ${active ? 'tool-btn-active' : ''} ${tone === 'danger' ? 'tool-btn-danger' : ''}`}
      onClick={onClick}
      title={hotkey ? `${label} · ${hotkey}` : label}
    >
      <Icon name={icon} size={17} />
      <span className="tool-btn-label">{label}</span>
    </button>
  )
}

export function ReadingPane(): JSX.Element {
  const openThreadId = useStore((s) => s.openThreadId)
  const thread = useStore((s) => s.threads.find((t) => t.id === s.openThreadId))
  const openComposer = useStore((s) => s.openComposer)
  const archive = useStore((s) => s.archive)
  const trash = useStore((s) => s.trash)
  const toggleStar = useStore((s) => s.toggleStar)
  const toggleUnread = useStore((s) => s.toggleUnread)
  const setSnoozeTarget = useStore((s) => s.setSnoozeTarget)
  const setLabelMenu = useStore((s) => s.setLabelMenu)
  const closeThread = useStore((s) => s.closeThread)

  if (!openThreadId || !thread) {
    return (
      <section className="reading-pane reading-pane-empty">
        <EmptyState
          icon="sparkle"
          title="Pick a conversation"
          hint="J / K to move · Enter to open · C to compose · ⌘K for commands"
        />
      </section>
    )
  }

  const labels = thread.labels
    .map((id) => LABELS.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))
  const receipt = thread.readReceipt

  return (
    <section className="reading-pane">
      <div className="reading-toolbar">
        <button className="tool-btn tool-back" onClick={closeThread} title="Back · U">
          <Icon name="chevron" size={18} className="caret-left" />
        </button>
        <div className="toolbar-actions">
          <ToolbarButton icon="reply" label="Reply" hotkey="R" onClick={() => openComposer('reply', thread)} />
          <ToolbarButton
            icon="reply-all"
            label="Reply all"
            hotkey="⇧R"
            onClick={() => openComposer('replyAll', thread)}
          />
          <ToolbarButton
            icon="forward"
            label="Forward"
            hotkey="F"
            onClick={() => openComposer('forward', thread)}
          />
          <span className="toolbar-sep" />
          <ToolbarButton icon="done" label="Done" hotkey="E" onClick={() => archive(thread.id)} />
          <ToolbarButton
            icon="clock"
            label="Snooze"
            hotkey="H"
            onClick={() => setSnoozeTarget(thread.id)}
          />
          <ToolbarButton
            icon="star"
            label="Star"
            hotkey="S"
            active={thread.starred}
            onClick={() => toggleStar(thread.id)}
          />
          <ToolbarButton
            icon="tag"
            label="Label"
            hotkey="L"
            onClick={() => setLabelMenu(thread.id)}
          />
          <ToolbarButton
            icon="eye"
            label="Unread"
            hotkey="⇧U"
            onClick={() => toggleUnread(thread.id)}
          />
          <ToolbarButton
            icon="trash"
            label="Delete"
            hotkey="⇧3"
            tone="danger"
            onClick={() => trash(thread.id)}
          />
        </div>
      </div>

      <div className="reading-scroll">
        <div className="reading-subject-block">
          <h1 className="reading-subject">{thread.subject}</h1>
          <div className="reading-chips">
            {labels.map((label) => (
              <span
                key={label.id}
                className="reading-chip"
                style={{ color: label.color, borderColor: `${label.color}66` }}
              >
                {label.name}
              </span>
            ))}
            {thread.snoozedUntil && (
              <span className="reading-chip chip-snooze">
                <Icon name="clock" size={12} /> Snoozed
              </span>
            )}
          </div>
        </div>

        {receipt && (
          <div className={`receipt-panel ${receipt.openedAt ? 'receipt-panel-open' : ''}`}>
            <Icon name="eye" size={16} />
            {receipt.openedAt ? (
              <span>
                Read {receipt.openCount}× — last opened {formatRelative(receipt.openedAt)} ago on{' '}
                {receipt.device}, {receipt.location}
              </span>
            ) : (
              <span>Delivered — not opened yet</span>
            )}
          </div>
        )}

        {thread.messages.map((message, i) => (
          <MessageCard
            key={message.id}
            message={message}
            defaultOpen={i === thread.messages.length - 1}
          />
        ))}

        <button className="reply-prompt" onClick={() => openComposer('reply', thread)}>
          <Icon name="reply" size={16} />
          Reply to {thread.messages[thread.messages.length - 1].from.name.split(' ')[0]}…
          <kbd>R</kbd>
        </button>
      </div>
    </section>
  )
}
