import { Icon, type IconName } from './Icons'

interface Props {
  icon: IconName
  title: string
  hint?: string
}

export function EmptyState({ icon, title, hint }: Props): JSX.Element {
  return (
    <div className="empty-state">
      <div className="empty-glow" />
      <div className="empty-icon">
        <Icon name={icon} size={34} />
      </div>
      <h3>{title}</h3>
      {hint && <p>{hint}</p>}
    </div>
  )
}
