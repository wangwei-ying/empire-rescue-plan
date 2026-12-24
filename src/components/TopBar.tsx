import {
  Archive,
  BookOpen,
  Bug,
  Coins,
  Crown,
  Flame,
  Newspaper,
  RotateCcw,
  Shield,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { getDisplayedBudget, getSanityLabel } from '../engine/fogOfWar'
import { useGameStore } from '../engine/store'

export function TopBar() {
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
  const turnDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`
  const turnTitle = pack.config.turnTitles[state.turn - 1] ?? ''
  const canBurn =
    state.phase === 'action' &&
    state.burnCountThisTurn < 2 &&
    state.resources.sanity > 20

  const pct = (val: number, max: number) => `${Math.max(0, Math.min(100, (val / max) * 100))}%`

  return (
    <header className="topbar">
      <button
        type="button"
        className="brand-cluster brand-home-btn"
        onClick={returnToTitle}
        title="返回主界面（当前进度已自动保存）"
      >
        <div className="imperial-seal" title="大明受命之宝">
          明
        </div>
        <div className="brand-meta">
          <h1>帝国拯救计划 · {pack.config.title}</h1>
          <div className="brand-turn">
            第 {state.turn}/{state.maxTurns} 季 · {turnDate}
            {turnTitle ? ` · 《${turnTitle}》` : ''}
          </div>
        </div>
      </button>

      <div className="resource-strip" aria-label="帝国核心资源">
        <div
          className={`resource-pill ${!budgetView.isAudited ? 'fog' : ''} ${budgetView.isDanger ? 'danger' : ''}`}
          title={budgetView.tooltip}
        >
          <div className="resource-head">
            <span className="resource-name">
              <Coins size={12} /> 国库<span className="res-label-ext">预算</span>
            </span>
            <span className={`audit-tag ${budgetView.isAudited ? 'verified' : 'fog'}`}>
              {budgetView.isAudited ? '已核' : '迷雾'}
            </span>
          </div>
          <div className="resource-val-row">
            <span className="resource-value">{budgetView.displayValue}</span>
            <span style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}>
              红线 -6
            </span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${budgetView.isDanger ? 'danger' : budgetView.isAudited ? 'jade' : ''}`}
              style={{
                width: budgetView.isAudited
                  ? pct(budgetView.trueValue + 10, 25)
                  : '32%',
              }}
            />
          </div>
        </div>

        <div
          className={`resource-pill ${state.resources.authority <= 2 ? 'danger' : ''}`}
          title="签发《皇家诏书》与震慑百官的消耗品；归零将触发权臣架空或政变。"
        >
          <div className="resource-head">
            <span className="resource-name">
              <Crown size={12} /> <span className="res-label-ext">皇家</span>权威
            </span>
            <span className="res-range-hint" style={{ fontSize: 10 }}>0~10</span>
          </div>
          <div className="resource-val-row">
            <span className="resource-value">{state.resources.authority}</span>
            <span style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}>
              红线 0
            </span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.authority <= 2 ? 'danger' : ''}`}
              style={{ width: pct(state.resources.authority, 10) }}
            />
          </div>
        </div>

        <div
          className={`resource-pill ${state.resources.stability < 2 ? 'danger' : ''}`}
          title="低于 2 时中原流寇暴涨；归零将触发京师民变。"
        >
          <div className="resource-head">
            <span className="resource-name">
              <Users size={12} /> 民心<span className="res-label-ext">稳定</span>
            </span>
            <span className="res-range-hint" style={{ fontSize: 10 }}>0~10</span>
          </div>
          <div className="resource-val-row">
            <span className="resource-value">{state.resources.stability}</span>
            <span style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}>
              预警 &lt;2
            </span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.stability < 2 ? 'danger' : 'jade'}`}
              style={{ width: pct(state.resources.stability, 10) }}
            />
          </div>
        </div>

        <div
          className={`resource-pill ${state.resources.military <= 2 ? 'danger' : ''}`}
          title="决定辽东与中原战线的抵御能力，>=6 时每回合额外稳固辽东。"
        >
          <div className="resource-head">
            <span className="resource-name">
              <Shield size={12} /> 军备<span className="res-label-ext">战力</span>
            </span>
            <span className="res-range-hint" style={{ fontSize: 10 }}>0~10</span>
          </div>
          <div className="resource-val-row">
            <span className="resource-value">{state.resources.military}</span>
            <span style={{ fontSize: 10, color: 'var(--ink-light-muted)' }}>
              精锐 ≥6
            </span>
          </div>
          <div className="mini-bar">
            <div
              className={`mini-bar-fill ${state.resources.military <= 2 ? 'danger' : ''}`}
              style={{ width: pct(state.resources.military, 10) }}
            />
          </div>
        </div>
      </div>

      <div className="topbar-actions">
        <div
          className="vital-cluster"
          title={`额外精力用于地图上的「密呈 / 暗访」等选做行动（必议朝政与奏折不耗精力）。龙体心神：${state.resources.sanity}/100（${sanityInfo.label}）`}
        >
          <div className="ap-group">
            <span className="ap-label">
              额外精力 {state.resources.actionPoints} · {sanityInfo.label} ({state.resources.sanity})
            </span>
            <div className="ap-beads">
              {Array.from({
                length: Math.max(state.resources.maxActionPoints, state.resources.actionPoints),
              }).map((_, idx) => (
                <span
                  key={idx}
                  className={`ap-bead ${idx < state.resources.actionPoints ? 'filled' : ''}`}
                />
              ))}
            </div>
          </div>
          <button
            id="btn-burn-sanity"
            type="button"
            className="burn-btn"
            disabled={!canBurn}
            onClick={burnSanityForAP}
            title="【可选微操】透支 20 点龙体/心神值，额外追加 1 点精力用于多查选做节点（不燃命也能正常过回合；心神 ≤ 40 触发【圣心多疑】）"
          >
            <Flame size={13} /> 燃命+1
          </button>
        </div>

        <button
          id="btn-open-newspaper"
          type="button"
          className="icon-btn"
          onClick={openNewspaper}
          title="重阅本季《京师邸报》"
        >
          <Newspaper size={14} /> 邸报
        </button>

        <button
          id="btn-open-dossier"
          type="button"
          className="icon-btn"
          onClick={openDossier}
          title="查阅朝臣列传、历期邸报与信息迷雾进度"
        >
          <Archive size={14} /> 档案
        </button>

        <button
          id="btn-open-chronicle"
          type="button"
          className="icon-btn"
          onClick={openChronicle}
          title="查阅《崇祯实录》编年史"
        >
          <BookOpen size={14} /> 实录
        </button>

        <button
          id="btn-toggle-sound"
          type="button"
          className="icon-btn"
          onClick={toggleSound}
          title={soundEnabled ? '关闭古风音效' : '开启古风音效'}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>

        <button
          id="btn-toggle-dev"
          type="button"
          className={`icon-btn ${devPanelOpen ? 'active' : ''}`}
          onClick={toggleDevPanel}
          title="开发者调试面板"
        >
          <Bug size={14} />
        </button>

        <button
          id="btn-reset-game"
          type="button"
          className="icon-btn"
          onClick={resetGame}
          title="重开一局"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </header>
  )
}

