import type { Contact, Label, Message, Snippet, Thread } from '@/types'

/** Deterministic vibrant accent color for an email address. */
const AVATAR_COLORS = [
  '#7c5cff',
  '#ff5c8a',
  '#22c1c3',
  '#ff8a3d',
  '#3da5ff',
  '#36d399',
  '#f0b429',
  '#e0529c',
  '#5c7cff',
  '#13c2c2'
]

export function colorFor(email: string): string {
  let hash = 0
  for (let i = 0; i < email.length; i++) {
    hash = (hash * 31 + email.charCodeAt(i)) | 0
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

export function contact(name: string, email: string): Contact {
  return { name, email, color: colorFor(email) }
}

export const ME = contact('You', 'you@gmail.com')

const c = {
  maya: contact('Maya Chen', 'maya@northwind.io'),
  devon: contact('Devon Park', 'devon.park@acme.co'),
  priya: contact('Priya Nair', 'priya@designkit.com'),
  leo: contact('Leo Martins', 'leo@stripe.com'),
  sara: contact('Sara Okafor', 'sara@northwind.io'),
  jonas: contact('Jonas Wilde', 'jonas@verdantvc.com'),
   TechDigest: contact('The Tech Digest', 'hello@techdigest.news'),
  github: contact('GitHub', 'noreply@github.com'),
  linkedin: contact('LinkedIn', 'updates@linkedin.com'),
  figma: contact('Figma', 'team@figma.com'),
  amazon: contact('Amazon', 'ship@amazon.com'),
  calendly: contact('Calendly', 'no-reply@calendly.com'),
  notion: contact('Notion', 'team@notion.so')
}

export const LABELS: Label[] = [
  { id: 'l-vip', name: 'VIP', color: '#ff5c8a' },
  { id: 'l-investors', name: 'Investors', color: '#7c5cff' },
  { id: 'l-design', name: 'Design', color: '#22c1c3' },
  { id: 'l-finance', name: 'Finance', color: '#f0b429' },
  { id: 'l-followup', name: 'Follow up', color: '#ff8a3d' }
]

export const SNIPPETS: Snippet[] = [
  {
    id: 's-intro',
    name: 'Double opt-in intro',
    trigger: ';intro',
    subject: 'Intro: {{personA}} <> {{personB}}',
    body: 'Hi both,\n\nWith permission on both sides, I am thrilled to connect you. {{personA}} — meet {{personB}}.\n\nI will let you two take it from here. Closing the loop on my end.\n\nBest,\nYou'
  },
  {
    id: 's-thanks',
    name: 'Thanks + next steps',
    trigger: ';thanks',
    subject: '',
    body: 'Thanks so much for the thoughtful note. This is really helpful.\n\nNext steps on my side:\n1. \n2. \n\nI will follow up by end of week.\n\nBest,\nYou'
  },
  {
    id: 's-decline',
    name: 'Polite decline',
    trigger: ';decline',
    subject: '',
    body: 'Thank you for thinking of me — I appreciate it. Unfortunately the timing is not right for me to take this on properly.\n\nWishing you the best with it.\n\nBest,\nYou'
  },
  {
    id: 's-meet',
    name: 'Propose a call',
    trigger: ';meet',
    subject: '',
    body: 'Would love to find time to talk this through. Here are a few windows that work for me:\n\n- Tue 10:00-11:30\n- Wed 14:00-16:00\n- Thu 09:00-10:00\n\nHappy to send a calendar invite once one works for you.\n\nBest,\nYou'
  }
]

let mid = 0
function msg(partial: Omit<Message, 'id'>): Message {
  return { id: `m-${++mid}`, ...partial }
}

/** Days/hours before the fixed "now" of 2026-05-15T16:00:00. */
const NOW = new Date('2026-05-15T16:00:00').getTime()
function ago(hours: number): string {
  return new Date(NOW - hours * 3600_000).toISOString()
}
function ahead(hours: number): string {
  return new Date(NOW + hours * 3600_000).toISOString()
}

function p(text: string): string {
  return text
    .split('\n\n')
    .map((para) => `<p>${para.replace(/\n/g, '<br/>')}</p>`)
    .join('')
}

export function buildThreads(): Thread[] {
  const threads: Thread[] = [
    {
      id: 't-1',
      subject: 'Series B term sheet — ready for your review',
      participants: [c.jonas, ME],
      snippet:
        'We are excited to move forward. Attached is the term sheet reflecting the $14M at the valuation we discussed...',
      lastDate: ago(1.5),
      unread: true,
      starred: true,
      pinned: true,
      labels: ['l-investors', 'l-vip'],
      split: 'important',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 1,
      messages: [
        msg({
          threadId: 't-1',
          from: c.jonas,
          to: [ME],
          cc: [],
          date: ago(1.5),
          unread: true,
          bodyText:
            'We are excited to move forward. Attached is the term sheet reflecting the $14M at the valuation we discussed on the call. A few of us reviewed it this morning and we think it is clean.\n\nCould you take a look today? Happy to hop on a call if anything is unclear. We would love to have signatures by Friday.\n\nJonas',
          bodyHtml: p(
            'We are excited to move forward. Attached is the term sheet reflecting the $14M at the valuation we discussed on the call. A few of us reviewed it this morning and we think it is clean.\n\nCould you take a look today? Happy to hop on a call if anything is unclear. We would love to have signatures by Friday.\n\nJonas'
          ),
          attachments: [
            { id: 'a-1', name: 'Northwind-TermSheet-v3.pdf', size: 248_900, mimeType: 'application/pdf' }
          ]
        })
      ]
    },
    {
      id: 't-2',
      subject: 'Re: Onboarding redesign — final flows',
      participants: [c.priya, ME, c.sara],
      snippet:
        'Pushed the final frames. The empty states use the new glass cards. Take a look when you can...',
      lastDate: ago(3),
      unread: true,
      starred: false,
      pinned: false,
      labels: ['l-design'],
      split: 'team',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-2',
          from: c.sara,
          to: [ME, c.priya],
          cc: [],
          date: ago(26),
          unread: false,
          bodyText:
            'Priya — can you get the final onboarding frames over today? Eng wants to start Monday.',
          bodyHtml: p(
            'Priya — can you get the final onboarding frames over today? Eng wants to start Monday.'
          ),
          attachments: []
        }),
        msg({
          threadId: 't-2',
          from: c.priya,
          to: [ME, c.sara],
          cc: [],
          date: ago(3),
          unread: true,
          bodyText:
            'Pushed the final frames. The empty states use the new glass cards and I tightened the spacing on step 3.\n\nTwo open questions:\n- Do we keep the progress dots or switch to a bar?\n- Should the skip link be visible on step 1?\n\nTake a look when you can.',
          bodyHtml: p(
            'Pushed the final frames. The empty states use the new glass cards and I tightened the spacing on step 3.\n\nTwo open questions:\n- Do we keep the progress dots or switch to a bar?\n- Should the skip link be visible on step 1?\n\nTake a look when you can.'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-3',
      subject: 'Quick favor — intro to someone on your design team?',
      participants: [c.devon, ME],
      snippet:
        'Hope you are well! We are hiring a senior product designer and I remembered you have a stellar team...',
      lastDate: ago(5),
      unread: true,
      starred: false,
      pinned: false,
      labels: ['l-followup'],
      split: 'important',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-3',
          from: c.devon,
          to: [ME],
          cc: [],
          date: ago(5),
          unread: true,
          bodyText:
            'Hope you are well! We are hiring a senior product designer and I remembered you have a stellar team. Any chance you could connect me with Priya for a quick chat? No pressure at all if the timing is bad.\n\nDevon',
          bodyHtml: p(
            'Hope you are well! We are hiring a senior product designer and I remembered you have a stellar team. Any chance you could connect me with Priya for a quick chat? No pressure at all if the timing is bad.\n\nDevon'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-4',
      subject: 'Your invoice from Stripe is available',
      participants: [c.leo, ME],
      snippet: 'Invoice #A41-2209 for April usage is ready. Total due: $1,204.55...',
      lastDate: ago(9),
      unread: false,
      starred: false,
      pinned: false,
      labels: ['l-finance'],
      split: 'updates',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 1,
      messages: [
        msg({
          threadId: 't-4',
          from: c.leo,
          to: [ME],
          cc: [],
          date: ago(9),
          unread: false,
          bodyText:
            'Invoice #A41-2209 for April usage is ready. Total due: $1,204.55. Auto-pay will run on May 20.',
          bodyHtml: p(
            'Invoice #A41-2209 for April usage is ready. Total due: $1,204.55. Auto-pay will run on May 20.'
          ),
          attachments: [
            { id: 'a-2', name: 'invoice-A41-2209.pdf', size: 88_100, mimeType: 'application/pdf' }
          ]
        })
      ]
    },
    {
      id: 't-5',
      subject: 'Standup notes + blockers for this sprint',
      participants: [c.maya, ME],
      snippet: 'Logged everything from this morning. Two blockers need your call before noon...',
      lastDate: ago(7),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'team',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-5',
          from: c.maya,
          to: [ME],
          cc: [],
          date: ago(7),
          unread: false,
          bodyText:
            'Logged everything from this morning. Two blockers need your call before noon:\n1. Auth migration — go or wait for the audit?\n2. The glass blur is janky on older GPUs. Ship a reduced-motion fallback?\n\nMaya',
          bodyHtml: p(
            'Logged everything from this morning. Two blockers need your call before noon:\n1. Auth migration — go or wait for the audit?\n2. The glass blur is janky on older GPUs. Ship a reduced-motion fallback?\n\nMaya'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-6',
      subject: '5 things in tech you should know this week',
      participants: [c.TechDigest, ME],
      snippet: 'The week in review: a new wave of on-device models, the glass UI trend...',
      lastDate: ago(12),
      unread: true,
      starred: false,
      pinned: false,
      labels: [],
      split: 'news',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-6',
          from: c.TechDigest,
          to: [ME],
          cc: [],
          date: ago(12),
          unread: true,
          bodyText:
            'The week in review: a new wave of on-device models, the glass UI trend goes mainstream, and why keyboard-first apps are having a moment.',
          bodyHtml: p(
            'The week in review: a new wave of on-device models, the glass UI trend goes mainstream, and why keyboard-first apps are having a moment.'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-7',
      subject: 'Priya commented on "Onboarding v4"',
      participants: [c.figma, ME],
      snippet: '"Love the refraction on the cards — can we dial the blur back 10%?"',
      lastDate: ago(4),
      unread: true,
      starred: false,
      pinned: false,
      labels: [],
      split: 'updates',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-7',
          from: c.figma,
          to: [ME],
          cc: [],
          date: ago(4),
          unread: true,
          bodyText: 'Priya commented: "Love the refraction on the cards — can we dial the blur back 10%?"',
          bodyHtml: p('Priya commented: "Love the refraction on the cards — can we dial the blur back 10%?"'),
          attachments: []
        })
      ]
    },
    {
      id: 't-8',
      subject: 'You have 9 new connections this week',
      participants: [c.linkedin, ME],
      snippet: 'See who is in your network and grow your reach...',
      lastDate: ago(20),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'social',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-8',
          from: c.linkedin,
          to: [ME],
          cc: [],
          date: ago(20),
          unread: false,
          bodyText: 'See who is in your network and grow your reach. 9 new connections are waiting.',
          bodyHtml: p('See who is in your network and grow your reach. 9 new connections are waiting.'),
          attachments: []
        })
      ]
    },
    {
      id: 't-9',
      subject: 'Security alert: new sign-in to GitHub',
      participants: [c.github, ME],
      snippet: 'We noticed a new sign-in from a device in San Francisco...',
      lastDate: ago(30),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'updates',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-9',
          from: c.github,
          to: [ME],
          cc: [],
          date: ago(30),
          unread: false,
          bodyText:
            'We noticed a new sign-in from a device in San Francisco. If this was you, no action is needed.',
          bodyHtml: p(
            'We noticed a new sign-in from a device in San Francisco. If this was you, no action is needed.'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-10',
      subject: 'Re: Coffee next week?',
      participants: [c.sara, ME],
      snippet: 'Tuesday works great. Let us do the place near the water...',
      lastDate: ago(48),
      unread: false,
      starred: true,
      pinned: false,
      labels: [],
      split: 'important',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-10',
          from: c.sara,
          to: [ME],
          cc: [],
          date: ago(48),
          unread: false,
          bodyText: 'Tuesday works great. Let us do the place near the water at 9. See you then!',
          bodyHtml: p('Tuesday works great. Let us do the place near the water at 9. See you then!'),
          attachments: []
        })
      ]
    },
    {
      id: 't-11',
      subject: 'Your order has shipped',
      participants: [c.amazon, ME],
      snippet: 'Mechanical keyboard (low-profile) is on the way. Arriving Friday...',
      lastDate: ago(15),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'updates',
      folder: 'inbox',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-11',
          from: c.amazon,
          to: [ME],
          cc: [],
          date: ago(15),
          unread: false,
          bodyText: 'Mechanical keyboard (low-profile) is on the way. Arriving Friday by 9pm.',
          bodyHtml: p('Mechanical keyboard (low-profile) is on the way. Arriving Friday by 9pm.'),
          attachments: []
        })
      ]
    },
    {
      id: 't-12',
      subject: 'Board meeting prep — agenda draft',
      participants: [c.maya, ME],
      snippet: 'First pass at the agenda. Want to lock it before snoozing this until Monday...',
      lastDate: ago(70),
      unread: false,
      starred: false,
      pinned: false,
      labels: ['l-followup'],
      split: 'important',
      folder: 'inbox',
      snoozedUntil: ahead(64),
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-12',
          from: c.maya,
          to: [ME],
          cc: [],
          date: ago(70),
          unread: false,
          bodyText:
            'First pass at the board agenda is in the doc. Want to lock it before Monday — adding the metrics section last.',
          bodyHtml: p(
            'First pass at the board agenda is in the doc. Want to lock it before Monday — adding the metrics section last.'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-13',
      subject: 'Re: Partnership proposal',
      participants: [ME, c.devon],
      snippet: 'Thanks for the detailed deck. Looping back with our side of the numbers...',
      lastDate: ago(28),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'important',
      folder: 'sent',
      snoozedUntil: null,
      readReceipt: {
        openedAt: ago(26),
        openCount: 3,
        device: 'iPhone',
        location: 'Austin, TX'
      },
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-13',
          from: ME,
          to: [c.devon],
          cc: [],
          date: ago(28),
          unread: false,
          bodyText:
            'Thanks for the detailed deck. Looping back with our side of the numbers by Thursday. Excited about this.',
          bodyHtml: p(
            'Thanks for the detailed deck. Looping back with our side of the numbers by Thursday. Excited about this.'
          ),
          attachments: []
        })
      ]
    },
    {
      id: 't-14',
      subject: 'Re: Logo exploration',
      participants: [ME, c.priya],
      snippet: 'Option C is the one. Can we see it on a dark glass background?',
      lastDate: ago(52),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'team',
      folder: 'sent',
      snoozedUntil: null,
      readReceipt: { openedAt: null, openCount: 0, device: '', location: '' },
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-14',
          from: ME,
          to: [c.priya],
          cc: [],
          date: ago(52),
          unread: false,
          bodyText: 'Option C is the one. Can we see it on a dark glass background?',
          bodyHtml: p('Option C is the one. Can we see it on a dark glass background?'),
          attachments: []
        })
      ]
    },
    {
      id: 't-15',
      subject: 'Welcome to Notion — get started',
      participants: [c.notion, ME],
      snippet: 'Here are three things to try first in your new workspace...',
      lastDate: ago(96),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'updates',
      folder: 'done',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-15',
          from: c.notion,
          to: [ME],
          cc: [],
          date: ago(96),
          unread: false,
          bodyText: 'Here are three things to try first in your new workspace.',
          bodyHtml: p('Here are three things to try first in your new workspace.'),
          attachments: []
        })
      ]
    },
    {
      id: 't-16',
      subject: 'Lunch spam — you won a cruise!!!',
      participants: [contact('Prize Team', 'win@totally-legit-prizes.biz'), ME],
      snippet: 'CONGRATULATIONS you have been selected click here now...',
      lastDate: ago(40),
      unread: false,
      starred: false,
      pinned: false,
      labels: [],
      split: 'updates',
      folder: 'spam',
      snoozedUntil: null,
      readReceipt: null,
      attachmentsCount: 0,
      messages: [
        msg({
          threadId: 't-16',
          from: contact('Prize Team', 'win@totally-legit-prizes.biz'),
          to: [ME],
          cc: [],
          date: ago(40),
          unread: false,
          bodyText: 'CONGRATULATIONS you have been selected click here now to claim your cruise.',
          bodyHtml: p('CONGRATULATIONS you have been selected click here now to claim your cruise.'),
          attachments: []
        })
      ]
    }
  ]
  return threads
}
