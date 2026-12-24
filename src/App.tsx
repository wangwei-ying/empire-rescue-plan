import { useEffect, useState } from 'react'
import { Compass, Scroll, ScrollText, Users, X } from 'lucide-react'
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
import { getPendingMandatoryCount } from './engine/scenarioLoader'
import { useGameStore } from './engine/store'
import { mingChongzhenPack } from './scenarios/ming_chongzhen'

export type MobileTab = 'map' | 'memorials' | 'decrees' | 'court'

export function App() {
  const initScenario = useGameStore((s) => s.initScenario)
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const showTitleScreen = useGameStore((s) => s.showTitleScreen)
  const toast = useGameStore((s) => s.toast)
  const clearToast = useGameStore((s) => s.clearToast)
  const [mobileTab, setMobileTab] = useState<MobileTab>('map')

  useEffect(() => {
    initScenario(mingChongzhenPack)
  }, [initScenario])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => clearToast(), 4200)
    return () => window.clearTimeout(timer)
  }, [toast, clearToast])

  if (showTitleScreen) {
    return <TitleScreen />
  }

  const isParanoid = state?.debuffs.includes('paranoia')
  const pending =
    pack && state
      ? getPendingMandatoryCount(state, pack)
      : { pendingNodes: 0, pendingMemorials: 0, total: 0 }

  return (
    <div className={`app-shell ${isParanoid ? 'paranoia-mode' : ''}`}>
      <TopBar />

      <div className={`workspace-grid mobile-tab-${mobileTab}`}>
        <div className={`pane-slot pane-left ${mobileTab === 'memorials' ? 'mobile-active' : ''}`}>
          <LeftColumn />
        </div>
        <div className={`pane-slot pane-center ${mobileTab === 'map' ? 'mobile-active' : ''}`}>
          <MapStage />
        </div>
        <div
          className={`pane-slot pane-right ${mobileTab === 'decrees' || mobileTab === 'court' ? 'mobile-active' : ''}`}
        >
          <RightColumn
            forcedTab={
              mobileTab === 'decrees'
                ? 'decrees'
                : mobileTab === 'court'
                  ? 'factions'
                  : undefined
            }
          />
        </div>
      </div>

      {/* Mobile Native Bottom Navigation Bar (hidden on desktop > 860px) */}
      <nav className="mobile-bottom-nav" aria-label="手机端底部导航">
        <button
          id="mobile-tab-map"
          type="button"
          className={`mobile-nav-btn ${mobileTab === 'map' ? 'active' : ''}`}
          onClick={() => setMobileTab('map')}
        >
          <span className="mobile-nav-icon">
            <Compass size={18} />
            {pending.pendingNodes > 0 && (
              <span className="nav-badge">{pending.pendingNodes}</span>
            )}
          </span>
          <span>沙盘</span>
        </button>

        <button
          id="mobile-tab-memorials"
          type="button"
          className={`mobile-nav-btn ${mobileTab === 'memorials' ? 'active' : ''}`}
          onClick={() => setMobileTab('memorials')}
        >
          <span className="mobile-nav-icon">
            <ScrollText size={18} />
            {pending.pendingMemorials > 0 && (
              <span className="nav-badge">{pending.pendingMemorials}</span>
            )}
          </span>
          <span>奏折</span>
        </button>

        <button
          id="mobile-tab-decrees"
          type="button"
          className={`mobile-nav-btn ${mobileTab === 'decrees' ? 'active' : ''}`}
          onClick={() => setMobileTab('decrees')}
        >
          <span className="mobile-nav-icon">
            <Scroll size={18} />
          </span>
          <span>诏书</span>
        </button>

        <button
          id="mobile-tab-court"
          type="button"
          className={`mobile-nav-btn ${mobileTab === 'court' ? 'active' : ''}`}
          onClick={() => setMobileTab('court')}
        >
          <span className="mobile-nav-icon">
            <Users size={18} />
          </span>
          <span>朝局</span>
        </button>
      </nav>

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
