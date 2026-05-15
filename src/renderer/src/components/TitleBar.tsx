import { useEffect, useRef } from 'react'
import { useStore } from '@/store/useStore'

export function TitleBar(): JSX.Element {
  const query = useStore((s) => s.query)
  const searchActive = useStore((s) => s.searchActive)
  const setQuery = useStore((s) => s.setQuery)
  const beginSearch = useStore((s) => s.beginSearch)
  const endSearch = useStore((s) => s.endSearch)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (searchActive) inputRef.current?.focus()
  }, [searchActive])

  return (
    <header className="titlebar">
      <div className="titlebar-brand">
        <span className="brand-mark" />
        <span className="brand-name">AgentMail</span>
      </div>

      <div className={`search ${searchActive ? 'search-active' : ''}`}>
        <span className="search-icon" aria-hidden>
          ⌕
        </span>
        <input
          ref={inputRef}
          className="search-input"
          placeholder="Search all mail…"
          value={query}
          onFocus={beginSearch}
          onChange={(e) => setQuery(e.target.value)}
          spellCheck={false}
        />
        {query ? (
          <button className="search-clear" onClick={endSearch} title="Clear search">
            ✕
          </button>
        ) : (
          <kbd className="search-kbd">/</kbd>
        )}
      </div>

      <div className="titlebar-right">
        <span className="account-chip">you@gmail.com</span>
      </div>
    </header>
  )
}
