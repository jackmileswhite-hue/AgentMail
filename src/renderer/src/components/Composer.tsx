import { useEffect, useRef, useState } from 'react'
import { useStore } from '@/store/useStore'
import { Icon } from './Icons'

const MODE_TITLE = {
  compose: 'New message',
  reply: 'Reply',
  replyAll: 'Reply all',
  forward: 'Forward'
} as const

export function Composer(): JSX.Element | null {
  const composer = useStore((s) => s.composer)
  const update = useStore((s) => s.updateComposer)
  const close = useStore((s) => s.closeComposer)
  const send = useStore((s) => s.sendComposer)
  const saveDraft = useStore((s) => s.saveDraft)
  const insertSnippet = useStore((s) => s.insertSnippet)
  const snippets = useStore((s) => s.snippets)

  const [snippetsOpen, setSnippetsOpen] = useState(false)
  const toRef = useRef<HTMLInputElement>(null)
  const bodyRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (!composer) return
    if (composer.mode === 'compose' || composer.mode === 'forward') toRef.current?.focus()
    else bodyRef.current?.focus()
  }, [composer?.mode])

  if (!composer) return null

  /** Expand a typed snippet trigger (e.g. ";thanks") into its full body. */
  function onBodyChange(value: string): void {
    const hit = snippets.find((sn) => value.endsWith(sn.trigger))
    if (hit) {
      update({ body: value.slice(0, -hit.trigger.length) + hit.body })
    } else {
      update({ body: value })
    }
  }

  return (
    <div className="overlay" onMouseDown={() => void saveDraft()}>
      <div className="composer" onMouseDown={(e) => e.stopPropagation()}>
        <div className="composer-head">
          <span className="composer-title">{MODE_TITLE[composer.mode]}</span>
          <div className="composer-head-actions">
            <button
              className={`intro-toggle ${composer.instantIntro ? 'intro-toggle-on' : ''}`}
              onClick={() => update({ instantIntro: !composer.instantIntro })}
              title="Double opt-in intro — recipients are Bcc'd"
            >
              <Icon name="sparkle" size={14} />
              Instant Intro
            </button>
            <button className="icon-btn" onClick={() => void saveDraft()} title="Save draft & close · Esc">
              ✕
            </button>
          </div>
        </div>

        {composer.instantIntro && (
          <div className="intro-banner">
            <Icon name="sparkle" size={14} />
            Double opt-in: recipients move to Bcc so each side can opt in before connecting.
          </div>
        )}

        <div className="composer-fields">
          <div className="field-row">
            <label>To</label>
            <input
              ref={toRef}
              value={composer.to}
              onChange={(e) => update({ to: e.target.value })}
              placeholder="name@example.com"
              spellCheck={false}
            />
            <button className="cc-toggle" onClick={() => update({ showCc: !composer.showCc })}>
              {composer.showCc ? 'Hide' : 'Cc / Bcc'}
            </button>
          </div>
          {composer.showCc && (
            <>
              <div className="field-row">
                <label>Cc</label>
                <input
                  value={composer.cc}
                  onChange={(e) => update({ cc: e.target.value })}
                  spellCheck={false}
                />
              </div>
              <div className="field-row">
                <label>Bcc</label>
                <input
                  value={composer.bcc}
                  onChange={(e) => update({ bcc: e.target.value })}
                  spellCheck={false}
                />
              </div>
            </>
          )}
          <div className="field-row">
            <label>Subject</label>
            <input
              value={composer.subject}
              onChange={(e) => update({ subject: e.target.value })}
              placeholder="Subject"
              spellCheck={false}
            />
          </div>
        </div>

        <textarea
          ref={bodyRef}
          className="composer-body"
          value={composer.body}
          onChange={(e) => onBodyChange(e.target.value)}
          placeholder="Write your message…  Type ; to expand a snippet."
        />

        <div className="composer-foot">
          <button className="send-btn" onClick={() => void send()}>
            <Icon name="send" size={16} />
            Send
            <kbd>⌘↵</kbd>
          </button>

          <div className="snippet-wrap">
            <button className="foot-btn" onClick={() => setSnippetsOpen((v) => !v)}>
              <Icon name="sparkle" size={15} />
              Snippets
            </button>
            {snippetsOpen && (
              <div className="snippet-menu" onMouseLeave={() => setSnippetsOpen(false)}>
                {snippets.map((sn) => (
                  <button
                    key={sn.id}
                    className="snippet-item"
                    onClick={() => {
                      insertSnippet(sn.id)
                      setSnippetsOpen(false)
                      bodyRef.current?.focus()
                    }}
                  >
                    <span className="snippet-name">{sn.name}</span>
                    <kbd>{sn.trigger}</kbd>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button className="foot-btn" title="Attach file">
            <Icon name="paperclip" size={15} />
            Attach
          </button>

          <span className="composer-spacer" />

          <button className="foot-btn foot-btn-danger" onClick={close} title="Discard draft">
            <Icon name="trash" size={15} />
            Discard
          </button>
        </div>
      </div>
    </div>
  )
}
