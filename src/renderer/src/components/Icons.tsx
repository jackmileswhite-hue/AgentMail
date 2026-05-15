interface IconProps {
  name: IconName
  size?: number
  className?: string
}

export type IconName =
  | 'inbox'
  | 'star'
  | 'clock'
  | 'send'
  | 'draft'
  | 'done'
  | 'spam'
  | 'trash'
  | 'tag'
  | 'pin'
  | 'paperclip'
  | 'reply'
  | 'reply-all'
  | 'forward'
  | 'eye'
  | 'search'
  | 'compose'
  | 'chevron'
  | 'sparkle'

function paths(name: IconName): JSX.Element {
  switch (name) {
    case 'inbox':
      return (
        <>
          <path d="M4 13h4l2 3h4l2-3h4" />
          <path d="M4 13l2.4-8h11.2L20 13v6H4z" />
        </>
      )
    case 'star':
      return <path d="M12 3.5l2.6 5.6 6 .7-4.5 4.2 1.2 6L12 17.3 6.7 20l1.2-6L3.4 9.8l6-.7z" />
    case 'clock':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M12 7v5.5l3.5 2.2" />
        </>
      )
    case 'send':
      return <path d="M21 3L3 10.5l7 2.5 2.5 7L21 3zM10 13l5-5" />
    case 'draft':
    case 'compose':
      return (
        <>
          <path d="M4 20h4L19 9l-4-4L4 16v4z" />
          <path d="M14 5l5 5" />
        </>
      )
    case 'done':
      return (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M8 12.5l2.5 2.5L16 9.5" />
        </>
      )
    case 'spam':
      return (
        <>
          <path d="M12 4l9 16H3z" />
          <path d="M12 10v4.5M12 17.2v.3" />
        </>
      )
    case 'trash':
      return (
        <>
          <path d="M4 7h16M9.5 7V4h5v3" />
          <path d="M6 7l1 13h10l1-13M10 11v6M14 11v6" />
        </>
      )
    case 'tag':
      return (
        <>
          <path d="M3 12.5V4h8.5L21 13.5 13.5 21 3 12.5z" />
          <circle cx="8" cy="9" r="1.6" />
        </>
      )
    case 'pin':
      return <path d="M12 3v7M8 10h8l-1.5 5h-5L8 10zM12 15v6" />
    case 'paperclip':
      return <path d="M20 11l-8.5 8.5a4.5 4.5 0 01-6.4-6.4L13 5a3 3 0 014.3 4.3l-8.2 8.2a1.5 1.5 0 01-2.2-2.1l7.6-7.6" />
    case 'reply':
      return (
        <>
          <path d="M9 7L3.5 12 9 17" />
          <path d="M3.5 12H13a7.5 7.5 0 017.5 7.5" />
        </>
      )
    case 'reply-all':
      return (
        <>
          <path d="M7 7l-5 5 5 5M12 7L7 12l5 5" />
          <path d="M7 12h7a7 7 0 017 7" />
        </>
      )
    case 'forward':
      return (
        <>
          <path d="M15 7l5.5 5L15 17" />
          <path d="M20.5 12H11a7.5 7.5 0 00-7.5 7.5" />
        </>
      )
    case 'eye':
      return (
        <>
          <path d="M2.5 12S6.5 5.5 12 5.5 21.5 12 21.5 12 17.5 18.5 12 18.5 2.5 12 2.5 12z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )
    case 'search':
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M16 16l5 5" />
        </>
      )
    case 'chevron':
      return <path d="M6 9l6 6 6-6" />
    case 'sparkle':
      return <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
    default:
      return <path d="" />
  }
}

export function Icon({ name, size = 18, className }: IconProps): JSX.Element {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {paths(name)}
    </svg>
  )
}
