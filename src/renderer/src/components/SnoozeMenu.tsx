import { useStore } from '@/store/useStore'
import { Icon } from './Icons'

interface SnoozeOption {
  label: string
  detail: string
  iso: string
}

function atHour(base: Date, addDays: number, hour: number): Date {
  const d = new Date(base)
  d.setDate(d.getDate() + addDays)
  d.setHours(hour, 0, 0, 0)
  return d
}

function buildOptions(): SnoozeOption[] {
  const now = new Date()
  const fmtDay = (d: Date): string =>
    d.toLocaleDateString(undefined, { weekday: 'long' })
  const fmtTime = (d: Date): string =>
    d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })

  const laterToday = new Date(now.getTime() + 3 * 3600_000)
  const tomorrow = atHour(now, 1, 9)
  const daysToSat = (6 - now.getDay() + 7) % 7 || 7
  const weekend = atHour(now, daysToSat, 9)
  const daysToMon = ((8 - now.getDay()) % 7) || 7
  const nextWeek = atHour(now, daysToMon, 9)

  return [
    { label: 'Later today', detail: fmtTime(laterToday), iso: laterToday.toISOString() },
    { label: 'Tomorrow', detail: `${fmtDay(tomorrow)}, ${fmtTime(tomorrow)}`, iso: tomorrow.toISOString() },
    { label: 'This weekend', detail: `${fmtDay(weekend)}, ${fmtTime(weekend)}`, iso: weekend.toISOString() },
    { label: 'Next week', detail: `${fmtDay(nextWeek)}, ${fmtTime(nextWeek)}`, iso: nextWeek.toISOString() }
  ]
}

export function SnoozeMenu(): JSX.Element | null {
  const targetId = useStore((s) => s.snoozeTargetId)
  const thread = useStore((s) => s.threads.find((t) => t.id === s.snoozeTargetId))
  const close = useStore((s) => s.setSnoozeTarget)
  const snooze = useStore((s) => s.snooze)
  const unsnooze = useStore((s) => s.unsnooze)

  if (!targetId || !thread) return null
  const options = buildOptions()

  return (
    <div className="overlay overlay-top" onMouseDown={() => close(null)}>
      <div className="mini-menu" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mini-menu-head">
          <Icon name="clock" size={16} />
          Snooze until…
        </div>
        {options.map((opt) => (
          <button
            key={opt.label}
            className="mini-menu-item"
            onClick={() => snooze(targetId, opt.iso, opt.label)}
          >
            <span className="mini-menu-label">{opt.label}</span>
            <span className="mini-menu-detail">{opt.detail}</span>
          </button>
        ))}
        {thread.snoozedUntil && (
          <button className="mini-menu-item mini-menu-item-danger" onClick={() => unsnooze(targetId)}>
            <span className="mini-menu-label">Unsnooze now</span>
            <span className="mini-menu-detail">Back to Inbox</span>
          </button>
        )}
      </div>
    </div>
  )
}
