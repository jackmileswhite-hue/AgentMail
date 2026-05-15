import { useStore } from '@/store/useStore'
import { KEYMAP } from '@/lib/keymap'

export function HelpOverlay(): JSX.Element | null {
  const open = useStore((s) => s.helpOpen)
  const setHelp = useStore((s) => s.setHelp)

  if (!open) return null

  return (
    <div className="overlay" onMouseDown={() => setHelp(false)}>
      <div className="help-card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="help-head">
          <h2>Keyboard shortcuts</h2>
          <button className="icon-btn" onClick={() => setHelp(false)}>
            ✕
          </button>
        </div>
        <div className="help-grid">
          {KEYMAP.map((group) => (
            <div className="help-group" key={group.title}>
              <h3>{group.title}</h3>
              {group.bindings.map((b) => (
                <div className="help-row" key={b.label}>
                  <span className="help-label">{b.label}</span>
                  <span className="help-keys">
                    {b.keys.map((k, i) => (
                      <kbd key={i}>{k}</kbd>
                    ))}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
