import { useStore } from '@/store/useStore'
import { LABELS } from '@/data/mockData'
import { Icon } from './Icons'

export function LabelMenu(): JSX.Element | null {
  const targetId = useStore((s) => s.labelMenuId)
  const thread = useStore((s) => s.threads.find((t) => t.id === s.labelMenuId))
  const close = useStore((s) => s.setLabelMenu)
  const applyLabel = useStore((s) => s.applyLabel)

  if (!targetId || !thread) return null

  return (
    <div className="overlay overlay-top" onMouseDown={() => close(null)}>
      <div className="mini-menu" onMouseDown={(e) => e.stopPropagation()}>
        <div className="mini-menu-head">
          <Icon name="tag" size={16} />
          Apply labels
        </div>
        {LABELS.map((label) => {
          const applied = thread.labels.includes(label.id)
          return (
            <button
              key={label.id}
              className="mini-menu-item label-pick"
              onClick={() => applyLabel(targetId, label.id)}
            >
              <span className="label-dot" style={{ background: label.color }} />
              <span className="mini-menu-label">{label.name}</span>
              <span className={`label-check ${applied ? 'label-check-on' : ''}`}>
                {applied && <Icon name="done" size={15} />}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
