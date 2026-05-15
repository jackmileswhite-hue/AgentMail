import type { Thread } from '@/types'
import { buildThreads } from '@/data/mockData'

/**
 * The seam between AgentMail's UI and Gmail.
 *
 * The UI never imports the Gmail API directly — it depends only on this
 * interface. Today `MockGmailService` serves realistic in-memory data so the
 * full client (triage, compose, search, splits, snooze, read statuses) can be
 * built and used. To go live, implement `GmailService` against the Gmail REST
 * API and swap the `gmail` export below. Nothing else changes.
 *
 * Mapping to the real Gmail API (users.* endpoints):
 *   fetchThreads()      -> users.threads.list + users.threads.get
 *   archive()           -> users.threads.modify  removeLabelIds: ['INBOX']
 *   trash()             -> users.threads.trash
 *   markSpam()          -> users.threads.modify  addLabelIds: ['SPAM']
 *   setUnread()         -> users.threads.modify  add/remove 'UNREAD'
 *   setStarred()        -> users.threads.modify  add/remove 'STARRED'
 *   sendMessage()       -> users.messages.send (raw RFC 2822, base64url)
 *   saveDraft()         -> users.drafts.create / users.drafts.update
 *
 * OAuth (scope https://mail.google.com/) is handled in the Electron main
 * process and surfaced to the renderer through the preload bridge.
 */

export interface SendPayload {
  to: string[]
  cc: string[]
  bcc: string[]
  subject: string
  body: string
  /** Set when replying/forwarding so the message threads correctly. */
  inReplyToThreadId?: string
}

export interface GmailService {
  fetchThreads(): Promise<Thread[]>
  sendMessage(payload: SendPayload): Promise<{ ok: true }>
  saveDraft(payload: SendPayload): Promise<{ ok: true }>
}

/** Simulated network latency so loading/optimistic states behave realistically. */
function latency<T>(value: T, ms = 280): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), ms))
}

class MockGmailService implements GmailService {
  fetchThreads(): Promise<Thread[]> {
    return latency(buildThreads(), 420)
  }

  sendMessage(payload: SendPayload): Promise<{ ok: true }> {
    // A real implementation base64url-encodes an RFC 2822 message here.
    console.info('[MockGmail] send', payload)
    return latency({ ok: true } as const)
  }

  saveDraft(payload: SendPayload): Promise<{ ok: true }> {
    console.info('[MockGmail] saveDraft', payload)
    return latency({ ok: true } as const)
  }
}

export const gmail: GmailService = new MockGmailService()
