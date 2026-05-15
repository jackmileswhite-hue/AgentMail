import type { Contact } from '@/types'
import { initials } from '@/lib/format'

interface Props {
  contact: Contact
  size?: number
}

export function Avatar({ contact, size = 38 }: Props): JSX.Element {
  return (
    <span
      className="avatar"
      style={{
        width: size,
        height: size,
        background: `linear-gradient(150deg, ${contact.color}, ${contact.color}99)`,
        fontSize: size * 0.36
      }}
      title={`${contact.name} <${contact.email}>`}
    >
      {initials(contact.name)}
    </span>
  )
}

interface StackProps {
  contacts: Contact[]
  size?: number
}

/** Overlapping avatars for multi-participant threads. */
export function AvatarStack({ contacts, size = 38 }: StackProps): JSX.Element {
  const shown = contacts.slice(0, 3)
  return (
    <span className="avatar-stack" style={{ height: size }}>
      {shown.map((contact, i) => (
        <span
          key={contact.email}
          style={{ marginLeft: i === 0 ? 0 : -size * 0.42, zIndex: shown.length - i }}
        >
          <Avatar contact={contact} size={size} />
        </span>
      ))}
    </span>
  )
}
