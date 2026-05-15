import { useStore } from '@/store/useStore'
import type { Thread } from '@/types'
import { ME, LABELS } from '@/data/mockData'
import { formatRelative } from '@/lib/format'
import { Avatar, AvatarStack } from './Avatar'
import { Icon } from './Icons'

interface Props {
  thread: Thread
  selected: boolean
}

export function ThreadRow({ thread, selected }: Props): JSX.Element {
  const openThread = useStore((s) => s.openThread)
  const select = useStore((s) => s.select)
  const toggleStar = useStore((s) => s.toggleStar)
  const openThreadId = useStore((s) => s.openThreadId)

  const isOpen = openThreadId === thread.id
  const isSent = thread.folder === 'sent'

  const people = isSent
    ? thread.messages[thread.messages.length - 1].to
    : thread.participants.filter((p) => p.email !== ME.email)
  const display = people.length ? people : thread.participants
  const names = display.map((p) => p.name.split(' ')[0]).join(', ')
  const labels = thread.labels
    .map((id) => LABELS.find((l) => l.id === id))
    .filter((l): l is NonNullable<typeof l> => Boolean(l))

  const receipt = thread.readReceipt
  const rowClass = [
    'thread-row',
    selected && 'thread-row-selected',
    isOpen && 'thread-row-open',
    thread.unread && 'thread-row-unread'
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div
      className={rowClass}
      data-id={thread.id}
      onMouseDown={() => select(thread.id)}
      onClick={() => openThread(thread.id)}
    >
      <span className="row-rail" />
      <span className={`unread-dot ${thread.unread ? 'unread-dot-on' : ''}`} />

      {display.length > 1 ? (
        <AvatarStack contacts={display} size={36} />
      ) : (
        <Avatar contact={display[0]} size={36} />
      )}

      <div className="row-body">
        <div className="row-top">
          <span className="row-people">
            {isSent && <span className="row-sent-tag">To</span>}
            {names}
            {thread.messages.length > 1 && (
              <span className="row-count">{thread.messages.length}</span>
            )}
          </span>
          <span className="row-time">
            {thread.pinned && <Icon name="pin" size={13} className="row-mini-icon" />}
            {thread.attachmentsCount > 0 && (
              <Icon name="paperclip" size={13} className="row-mini-icon" />
            )}
            {formatRelative(thread.lastDate)}
          </span>
        </div>
        <div className="row-subject">{thread.subject}</div>
        <div className="row-bottom">
          <span className="row-snippet">{thread.snippet}</span>
          <span className="row-tags">
            {receipt &&
              (receipt.openedAt ? (
                <span className="receipt receipt-open" title={`Opened ${receipt.openCount}×`}>
                  <Icon name="eye" size={12} /> Read
                </span>
              ) : (
                <span className="receipt receipt-unopened" title="Not opened yet">
                  <Icon name="eye" size={12} /> Sent
                </span>
              ))}
            {labels.map((label) => (
              <span
                key={label.id}
                className="row-label"
                style={{ color: label.color, borderColor: `${label.color}66` }}
              >
                {label.name}
              </span>
            ))}
          </span>
        </div>
      </div>

      <button
        className={`row-star ${thread.starred ? 'row-star-on' : ''}`}
        onClick={(e) => {
          e.stopPropagation()
          toggleStar(thread.id)
        }}
        title="Star"
      >
        <Icon name="star" size={16} />
      </button>
    </div>
  )
}
