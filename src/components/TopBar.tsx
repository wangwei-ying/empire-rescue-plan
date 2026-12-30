import {
  Archive,
  BookOpen,
  Bug,
  Coins,
  Crown,
  Flame,
  Newspaper,
  RotateCcw,
  Scroll,
  ScrollText,
  Shield,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { getDisplayedBudget, getSanityLabel } from '../engine/fogOfWar'
import { useGameStore } from '../engine/store'
import type { DesktopDrawer } from '../App'

interface TopBarProps {
  desktopDrawer: DesktopDrawer
  onToggleDrawer: (target: Exclude<DesktopDrawer, 'none'>) => void
  pendingMemorials: number
}

export function TopBar({
  desktopDrawer,
  onToggleDrawer,
  pendingMemorials,
}: TopBarProps) {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const openNewspaper = useGameStore((s) => s.openNewspaper)
  const openChronicle = useGameStore((s) => s.openChronicle)
  const openDossier = useGameStore((s) => s.openDossier)
  const toggleDevPanel = useGameStore((s) => s.toggleDevPanel)
  const devPanelOpen = useGameStore((s) => s.devPanelOpen)
  const soundEnabled = useGameStore((s) => s.soundEnabled)
  const toggleSound = useGameStore((s) => s.toggleSound)
  const burnSanityForAP = useGameStore((s) => s.burnSanityForAP)
  const resetGame = useGameStore((s) => s.resetGame)
  const returnToTitle = useGameStore((s) => s.returnToTitle)

  if (!pack || !state) return null

  const budgetView = getDisplayedBudget(state)
  const sanityInfo = getSanityLabel(state.resources.sanity)
  const turnDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 季`
  const turnTitle = pack.config.turnTitles[state.turn - 1] ?? ''
  const canBurn =
    state.phase === 'action' &&
    state.burnCountThisTurn < 2 &&
    state.resources.sanity > 20

  const pct = (val: number, max: number) => `${Math.max(0, Math.min(100, (val / max) * 100))}%`

  return (
    <header className="topbar suzerain-topbar">
      {/* Left: Imperial Seal + Date + 12-pip micro timeline */}
      <div className="topbar-left">
        <button
          type="button"
          className="brand-cluster brand-home-btn"
          onClick={returnToTitle}
          title="返回主界面（已自动存档）"
        >
          <div className="imperial-seal compact" title="大明受命之宝">
            明
          </div>
          <div className="brand-meta">
            <div className="brand-season-line">
              <strong>{turnDate}</strong>
              {turnTitle && <span className="brand-chapter">· {turnTitle}</span>}
            </div>
            <div className="season-pips" title={`第 ${state.turn} / ${state.maxTurns} 季`}>
              {pack.config.turnTitles.map((title, idx) => {
                const n = idx + 1
                const status = n < state.turn ? 'done' : n === state.turn ? 'current' : 'future'
                return (
                  <span
                    key={n}
                    className={`season-pip ${status}`}
                    title={status === 'future' ? `第 ${n} 季 · 未启` : `第 ${n} 季 · ${title}`}
                  />
                )
              })}
              <span className="season-pip-num">
                {state.turn}/{state.maxTurns}
              </span>
            </div>
          </div>
        </button>
      </div>

      {/* Center: 4 Ultra-Clean Suzerain Resource Meters */}
      <div className="resource-strip compact" aria-label="帝国核心资源">
        <div
          className={`resource-pill compact ${!budgetView.isAudited ? 'fog' : ''} ${budgetView.isDanger ? 'danger' : ''}`}
          title={`${budgetView.tooltip}（跌穿 -6 触发兵变）`}
        >
          <div className="res-inline">
            <span className="resource-name">
              <Coins size={12} /> 国库
            </span>
            <span className="resource-value">{budgetView.displayValue.replace(/\s+/g, '')}</span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${budgetView.isDanger ? 'danger' : budgetView.isAudited ? 'jade' : ''}`}
              style={{
                width: budgetView.isAudited ? pct(budgetView.trueValue + 10, 25) : '32%',
              }}
            />
          </div>
        </div>

        <div
          className={`resource-pill compact ${state.resources.authority <= 2 ? 'danger' : ''}`}
          title="皇家权威（0~10）：颁诏消耗，归零触发架空"
        >
          <div className="res-inline">
            <span className="resource-name">
              <Crown size={12} /> 权威
            </span>
            <span className="resource-value">{state.resources.authority}</span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.authority <= 2 ? 'danger' : ''}`}
              style={{ width: pct(state.resources.authority, 10) }}
            />
          </div>
        </div>

        <div
          className={`resource-pill compact ${state.resources.stability < 2 ? 'danger' : ''}`}
          title="民心稳定（0~10）：低于 2 流寇暴涨，归零触发内变"
        >
          <div className="res-inline">
            <span className="resource-name">
              <Users size={12} /> 民心
            </span>
            <span className="resource-value">{state.resources.stability}</span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.stability < 2 ? 'danger' : 'jade'}`}
              style={{ width: pct(state.resources.stability, 10) }}
            />
          </div>
        </div>

        <div
          className={`resource-pill compact ${state.resources.military <= 2 ? 'danger' : ''}`}
          title="军备战力（0~10）：≥6 时每季额外稳固辽东"
        >
          <div className="res-inline">
            <span className="resource-name">
              <Shield size={12} /> 军备
            </span>
            <span className="resource-value">{state.resources.military}</span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.military <= 2 ? 'danger' : ''}`}
              style={{ width: pct(state.resources.military, 10) }}
            />
          </div>
        </div>
      </div>

      {/* Right: Vital/AP + Suzerain Drawer Buttons + Quick Tools */}
      <div className="topbar-actions">
        <div
          className="vital-cluster compact"
          title={`额外精力用于地图青标密查（必议与奏折不耗精力）。心神 ${state.resources.sanity}/100（${sanityInfo.label}）`}
        >
          <span className="ap-compact">
            精力<strong>{state.resources.actionPoints}</strong>
            <span className="ap-beads">
              {Array.from({
                length: Math.max(state.resources.maxActionPoints, state.resources.actionPoints),
              }).map((_, idx) => (
                <span
                  key={idx}
                  className={`ap-bead ${idx < state.resources.actionPoints ? 'filled' : ''}`}
                />
              ))}
            </span>
          </span>
          <span className="sanity-compact" style={{ color: state.resources.sanity <= 40 ? '#ff8e85' : 'var(--ink-light-muted)' }}>
            神{state.resources.sanity}
          </span>
          <button
            id="btn-burn-sanity"
            type="button"
            className="burn-btn compact"
            disabled={!canBurn}
            onClick={burnSanityForAP}
            title="透支 20 心神换 +1 额外精力（≤40 触发多疑）"
          >
            <Flame size={12} /> 燃命
          </button>
        </div>

        {/* Desktop Suzerain Drawer Toggles */}
        <div className="desktop-drawer-group">
          <button
            id="btn-drawer-memorials"
            type="button"
            className={`icon-btn drawer-trigger ${desktopDrawer === 'memorials' ? 'active' : ''}`}
            onClick={() => onToggleDrawer('memorials')}
            title="御案奏折与密档"
          >
            <ScrollText size={14} /> 奏折
            {pendingMemorials > 0 && <span className="inline-badge">{pendingMemorials}</span>}
          </button>

          <button
            id="btn-drawer-decrees"
            type="button"
            className={`icon-btn drawer-trigger ${desktopDrawer === 'decrees' ? 'active' : ''}`}
            onClick={() => onToggleDrawer('decrees')}
            title="皇家诏书"
          >
            <Scroll size={14} /> 诏书
          </button>

          <button
            id="btn-drawer-court"
            type="button"
            className={`icon-btn drawer-trigger ${desktopDrawer === 'court' ? 'active' : ''}`}
            onClick={() => onToggleDrawer('court')}
            title="四方派系与政治光谱"
          >
            <Users size={14} /> 朝局
          </button>
        </div>

        <button
          id="btn-open-newspaper"
          type="button"
          className="icon-btn"
          onClick={openNewspaper}
          title="本季《京师邸报》"
        >
          <Newspaper size={14} /> <span className="btn-txt-hide-sm">邸报</span>
        </button>

        <button
          id="btn-open-dossier"
          type="button"
          className="icon-btn"
          onClick={openDossier}
          title="人物档案与历期邸报"
        >
          <Archive size={14} /> <span className="btn-txt-hide-sm">档案</span>
        </button>

        <button
          id="btn-open-chronicle"
          type="button"
          className="icon-btn"
          onClick={openChronicle}
          title="《崇祯实录》"
        >
          <BookOpen size={14} />
        </button>

        <button
          id="btn-toggle-sound"
          type="button"
          className="icon-btn"
          onClick={toggleSound}
          title={soundEnabled ? '关闭音效' : '开启音效'}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>

        <button
          id="btn-toggle-dev"
          type="button"
          className={`icon-btn ${devPanelOpen ? 'active' : ''}`}
          onClick={toggleDevPanel}
          title="调试"
        >
          <Bug size={14} />
        </button>

        <button
          id="btn-reset-game"
          type="button"
          className="icon-btn"
          onClick={resetGame}
          title="重开新局"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </header>
  )
}
