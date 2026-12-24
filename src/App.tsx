import { useEffect } from 'react'
import { X } from 'lucide-react'
import { ChronicleModal } from './components/ChronicleModal'
import { DevPanel } from './components/DevPanel'
import { DialogueModal } from './components/DialogueModal'
import { DossierModal } from './components/DossierModal'
import { EndingModal } from './components/EndingModal'
import { LeftColumn } from './components/LeftColumn'
import { MapStage } from './components/MapStage'
import { MemorialModal } from './components/MemorialModal'
import { NewspaperModal } from './components/NewspaperModal'
import { ResolutionModal } from './components/ResolutionModal'
import { RightColumn } from './components/RightColumn'
import { TitleScreen } from './components/TitleScreen'
import { TopBar } from './components/TopBar'
import { useGameStore } from './engine/store'
import { mingChongzhenPack } from './scenarios/ming_chongzhen'

export function App() {
  const initScenario = useGameStore((s) => s.initScenario)
  const state = useGameStore((s) => s.state)
  const showTitleScreen = useGameStore((s) => s.showTitleScreen)
  const toast = useGameStore((s) => s.toast)
  const clearToast = useGameStore((s) => s.clearToast)

  useEffect(() => {
    initScenario(mingChongzhenPack)
  }, [initScenario])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => clearToast(), 4800)
    return () => window.clearTimeout(timer)
  }, [toast, clearToast])

  if (showTitleScreen) {
    return <TitleScreen />
  }

  const isParanoid = state?.debuffs.includes('paranoia')

  return (
    <div className={`app-shell ${isParanoid ? 'paranoia-mode' : ''}`}>
      <TopBar />

      <div className="workspace-grid">
        <LeftColumn />
        <MapStage />
        <RightColumn />
      </div>

      {/* Interactive Modals */}
      <NewspaperModal />
      <DialogueModal />
      <MemorialModal />
      <ResolutionModal />
      <EndingModal />
      <ChronicleModal />
      <DossierModal />
      <DevPanel />

      {/* Toast Notification */}
      {toast && (
        <div
          className={`toast-banner ${toast.tone === 'crimson' ? 'crimson' : ''}`}
          role="status"
          aria-live="polite"
        >
          <div>
            <div className="toast-title">{toast.title}</div>
            {toast.detail && <div className="toast-detail">{toast.detail}</div>}
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ padding: '4px 6px' }}
            onClick={clearToast}
            aria-label="关闭提示"
          >
            <X size={13} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
