import { useState } from 'react'
import type { Message } from '@/types'
import { ME } from '@/data/mockData'
import { formatDateTime, formatBytes } from '@/lib/format'
import { Avatar } from './Avatar'
import { Icon } from './Icons'

interface Props {
  message: Message
  defaultOpen: boolean
}

export function MessageCard({ message, defaultOpen }: Props): JSX.Element {
  const [open, setOpen] = useState(defaultOpen)
  const outbound = message.from.email === ME.email
  const recipients = [...message.to, ...message.cc].map((p) => p.name).join(', ')

  return (
    <article className={`message-card ${open ? 'message-open' : ''}`}>
      <header className="message-head" onClick={() => setOpen((v) => !v)}>
        <Avatar contact={message.from} size={42} />
        <div className="message-who">
          <div className="message-from">
            <strong>{message.from.name}</strong>
            {outbound && <span className="you-tag">You</span>}
            <span className="message-email">{message.from.email}</span>
          </div>
          <div className="message-to">to {recipients || 'me'}</div>
        </div>
        <div className="message-date">
          {formatDateTime(message.date)}
          <Icon name="chevron" size={15} className={`message-caret ${open ? 'caret-up' : ''}`} />
        </div>
      </header>

      {open && (
        <>
          <div
            className="message-body"
            dangerouslySetInnerHTML={{ __html: message.bodyHtml }}
          />
          {message.attachments.length > 0 && (
            <div className="attachment-row">
              {message.attachments.map((att) => (
                <div className="attachment" key={att.id}>
                  <span className="attachment-icon">
                    <Icon name="paperclip" size={15} />
                  </span>
                  <span className="attachment-meta">
                    <span className="attachment-name">{att.name}</span>
                    <span className="attachment-size">{formatBytes(att.size)}</span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  )
}
