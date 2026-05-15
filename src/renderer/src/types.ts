/** Core domain types for AgentMail. Designed to map cleanly onto the Gmail API. */

export type ThreadId = string
export type MessageId = string

export interface Contact {
  name: string
  email: string
  /** Stable accent color derived from the address; used for avatars. */
  color: string
}

export interface Attachment {
  id: string
  name: string
  size: number
  mimeType: string
}

export interface Message {
  id: MessageId
  threadId: ThreadId
  from: Contact
  to: Contact[]
  cc: Contact[]
  date: string
  bodyHtml: string
  bodyText: string
  attachments: Attachment[]
  unread: boolean
}

/** Split Inbox sections, mirroring Superhuman's splits. */
export type SplitId = 'important' | 'team' | 'news' | 'social' | 'updates'

export type Folder =
  | 'inbox'
  | 'starred'
  | 'snoozed'
  | 'sent'
  | 'drafts'
  | 'done'
  | 'spam'
  | 'trash'

export interface ReadReceipt {
  /** ISO timestamp of the first open, or null if not yet opened. */
  openedAt: string | null
  openCount: number
  device: string
  location: string
}

export interface Thread {
  id: ThreadId
  subject: string
  participants: Contact[]
  messages: Message[]
  snippet: string
  lastDate: string
  unread: boolean
  starred: boolean
  pinned: boolean
  labels: string[]
  split: SplitId
  folder: Folder
  /** ISO timestamp; when set and in the future the thread lives in Snoozed. */
  snoozedUntil: string | null
  /** Present on threads you sent — powers the read-status indicator. */
  readReceipt: ReadReceipt | null
  attachmentsCount: number
}

export interface Label {
  id: string
  name: string
  color: string
}

export interface Snippet {
  id: string
  name: string
  /** Typed-expansion trigger, e.g. ";intro". */
  trigger: string
  subject: string
  body: string
}
