import { useEffect } from 'react'
import { useStore } from '@/store/useStore'
import { useHotkeys } from '@/hooks/useHotkeys'
import { TitleBar } from './components/TitleBar'
import { Sidebar } from './components/Sidebar'
import { ThreadList } from './components/ThreadList'
import { ReadingPane } from './components/ReadingPane'
import { Composer } from './components/Composer'
import { CommandPalette } from './components/CommandPalette'
import { HelpOverlay } from './components/HelpOverlay'
import { SnoozeMenu } from './components/SnoozeMenu'
import { LabelMenu } from './components/LabelMenu'
import { Toasts } from './components/Toasts'

export function App(): JSX.Element {
  const load = useStore((s) => s.load)
  useHotkeys()

  useEffect(() => {
    void load()
  }, [load])

  return (
    <div className="app">
      <div className="aurora" aria-hidden>
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
        <span className="orb orb-4" />
      </div>

      <TitleBar />

      <div className="workspace">
        <Sidebar />
        <main className="mail">
          <ThreadList />
          <ReadingPane />
        </main>
      </div>

      <Composer />
      <CommandPalette />
      <SnoozeMenu />
      <LabelMenu />
      <HelpOverlay />
      <Toasts />
    </div>
  )
}
