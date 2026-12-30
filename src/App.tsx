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
import {
  getAvailableNodesForTurn,
  getMemorialsForTurn,
  getPendingMandatoryCount,
} from './engine/scenarioLoader'
import { useGameStore } from './engine/store'
import { mingChongzhenPack } from './scenarios/ming_chongzhen'

export type MobileTab = 'map' | 'memorials' | 'decrees' | 'court'
export type DesktopDrawer = 'none' | 'memorials' | 'decrees' | 'court'

export function App() {
  const initScenario = useGameStore((s) => s.initScenario)
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const showTitleScreen = useGameStore((s) => s.showTitleScreen)
  const startDialogueNode = useGameStore((s) => s.startDialogueNode)
  const openMemorial = useGameStore((s) => s.openMemorial)
  const toast = useGameStore((s) => s.toast)
  const clearToast = useGameStore((s) => s.clearToast)
  const [mobileTab, setMobileTab] = useState<MobileTab>('map')
  const [desktopDrawer, setDesktopDrawer] = useState<DesktopDrawer>('none')

  useEffect(() => {
    initScenario(mingChongzhenPack)
  }, [initScenario])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => clearToast(), 3800)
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

  const toggleDesktopDrawer = (target: Exclude<DesktopDrawer, 'none'>) => {
    setDesktopDrawer((cur) => (cur === target ? 'none' : target))
  }

  // Smart one-click guidance: jump straight into the next pending mandatory event or memorial!
  const handleNextMandatoryAction = () => {
    if (!pack || !state) return
    const nextNode = getAvailableNodesForTurn(state, pack).find(
      (n) => n.mandatory && !state.completedNodes.includes(n.id),
    )
    if (nextNode) {
      setDesktopDrawer('none')
      setMobileTab('map')
      startDialogueNode(nextNode.id)
      return
    }
    const nextMemorial = getMemorialsForTurn(state, pack).find(
      (m) => !state.resolvedMemorials.includes(m.id),
    )
    if (nextMemorial) {
      openMemorial(nextMemorial.id)
    }
  }

  return (
    <div className={`app-shell ${isParanoid ? 'paranoia-mode' : ''}`}>
      <TopBar />

      <div className={`suzerain-stage mobile-tab-${mobileTab}`}>
        {/* Full-Bleed Ming Empire Map Hero + Bottom Command Bar */}
        <div className={`pane-slot pane-center ${mobileTab === 'map' ? 'mobile-active' : ''}`}>
          <MapStage
            desktopDrawer={desktopDrawer}
            onToggleDrawer={toggleDesktopDrawer}
            onNextMandatory={handleNextMandatoryAction}
          />
        </div>

        {/* Click-away scrim when a desktop slide-over drawer is open */}
        {desktopDrawer !== 'none' && (
          <div
            className="drawer-scrim"
            aria-hidden="true"
            onClick={() => setDesktopDrawer('none')}
          />
        )}

        {/* Left Slide-Over Drawer: Memorials & Active Intel */}
        <div
          className={`pane-slot pane-left drawer-panel left ${desktopDrawer === 'memorials' ? 'drawer-open' : ''} ${mobileTab === 'memorials' ? 'mobile-active' : ''}`}
        >
          <LeftColumn onClose={() => setDesktopDrawer('none')} />
        </div>

        {/* Right Slide-Over Drawer: Royal Decrees & Court Factions */}
        <div
          className={`pane-slot pane-right drawer-panel right ${desktopDrawer === 'decrees' || desktopDrawer === 'court' ? 'drawer-open' : ''} ${mobileTab === 'decrees' || mobileTab === 'court' ? 'mobile-active' : ''}`}
        >
          <RightColumn
            forcedTab={
              desktopDrawer === 'decrees'
                ? 'decrees'
                : desktopDrawer === 'court'
                  ? 'factions'
                  : mobileTab === 'decrees'
                    ? 'decrees'
                    : mobileTab === 'court'
                      ? 'factions'
                      : undefined
            }
            onSwitchTab={(next) => {
              setDesktopDrawer(next === 'decrees' ? 'decrees' : 'court')
              setMobileTab(next === 'decrees' ? 'decrees' : 'court')
            }}
            onClose={() => setDesktopDrawer('none')}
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
            <Compass size={20} />
            {pending.pendingNodes > 0 && (
              <span className="nav-badge">{pending.pendingNodes}</span>
            )}
          </span>
          <span>舆图</span>
        </button>

        <button
          id="mobile-tab-memorials"
          type="button"
          className={`mobile-nav-btn ${mobileTab === 'memorials' ? 'active' : ''}`}
          onClick={() => setMobileTab('memorials')}
        >
          <span className="mobile-nav-icon">
            <ScrollText size={20} />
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
            <Scroll size={20} />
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
            <Users size={20} />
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
            style={{ padding: '6px 8px' }}
            onClick={clearToast}
            aria-label="关闭提示"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
