/** Canonical hotkey reference — feeds the `?` help overlay. */

export interface KeyBinding {
  keys: string[]
  label: string
}

export interface KeyGroup {
  title: string
  bindings: KeyBinding[]
}

export const KEYMAP: KeyGroup[] = [
  {
    title: 'Navigate',
    bindings: [
      { keys: ['J'], label: 'Move down' },
      { keys: ['K'], label: 'Move up' },
      { keys: ['↵', 'O'], label: 'Open conversation' },
      { keys: ['U', 'Esc'], label: 'Back to list' },
      { keys: ['⇧', 'G'], label: 'Jump to bottom' },
      { keys: ['[', ']'], label: 'Previous / next split' }
    ]
  },
  {
    title: 'Go to',
    bindings: [
      { keys: ['G', 'I'], label: 'Inbox' },
      { keys: ['G', 'S'], label: 'Starred' },
      { keys: ['G', 'U'], label: 'Snoozed' },
      { keys: ['G', 'T'], label: 'Sent' },
      { keys: ['G', 'D'], label: 'Drafts' },
      { keys: ['G', 'E'], label: 'Done' }
    ]
  },
  {
    title: 'Triage',
    bindings: [
      { keys: ['E'], label: 'Mark done (archive)' },
      { keys: ['H'], label: 'Snooze / remind me' },
      { keys: ['S'], label: 'Star' },
      { keys: ['P'], label: 'Pin to top' },
      { keys: ['L'], label: 'Label' },
      { keys: ['⇧', 'U'], label: 'Mark unread' },
      { keys: ['⇧', '3'], label: 'Delete' },
      { keys: ['⇧', '1'], label: 'Report spam' }
    ]
  },
  {
    title: 'Compose',
    bindings: [
      { keys: ['C'], label: 'Compose' },
      { keys: ['R'], label: 'Reply' },
      { keys: ['⇧', 'R'], label: 'Reply all' },
      { keys: ['F'], label: 'Forward' },
      { keys: ['⌘', '↵'], label: 'Send' },
      { keys: ['Esc'], label: 'Save draft & close' }
    ]
  },
  {
    title: 'Power',
    bindings: [
      { keys: ['⌘', 'K'], label: 'Command palette' },
      { keys: ['/'], label: 'Search' },
      { keys: ['?'], label: 'Keyboard shortcuts' }
    ]
  }
]
