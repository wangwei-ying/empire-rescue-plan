import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  Landmark,
  PlayCircle,
  Scroll,
  ScrollText,
  Swords,
  Users,
} from 'lucide-react'
import mingMapImg from '../assets/ming_empire_map.jpg'
import {
  getAvailableNodesForTurn,
  getPendingMandatoryCount,
} from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'
import type { DesktopDrawer } from '../App'
import type { DialogueNode } from '../engine/schema'

function nodeIcon(type: DialogueNode['type']) {
  switch (type) {
    case 'military':
      return <Swords size={20} />
    case 'secret':
      return <Eye size={20} />
    case 'visit':
      return <Compass size={20} />
    default:
      return <Landmark size={20} />
  }
}

function shortLocation(raw: string): string {
  const head = raw.split('·')[0].trim()
  return head.length > 5 ? head.slice(0, 5) : head
}

const MING_CITIES: Array<{
  name: string
  x: number
  y: number
  capital?: boolean
  pass?: boolean
}> = [
  { name: '北京', x: 896, y: 234, capital: true },
  { name: '山海关', x: 1018, y: 186, pass: true },
  { name: '锦州', x: 1094, y: 148, pass: true },
  { name: '大同', x: 752, y: 222, pass: true },
  { name: '宁武关', x: 694, y: 312, pass: true },
  { name: '西安', x: 526, y: 472 },
  { name: '潼关', x: 598, y: 492, pass: true },
  { name: '洛阳', x: 692, y: 504 },
  { name: '开封', x: 816, y: 492 },
  { name: '武昌', x: 794, y: 692 },
  { name: '南京', x: 1010, y: 660, capital: true },
  { name: '苏州', x: 1086, y: 706 },
]

const REGION_WATERMARKS: Array<{ name: string; x: number; y: number }> = [
  { name: '辽 东', x: 1152, y: 118 },
  { name: '北 直 隶', x: 856, y: 326 },
  { name: '山 西', x: 708, y: 378 },
  { name: '陕 西', x: 516, y: 420 },
  { name: '河 南', x: 752, y: 558 },
  { name: '湖 广', x: 720, y: 744 },
  { name: '南 直 隶', x: 966, y: 604 },
]

interface MapStageProps {
  desktopDrawer: DesktopDrawer
  onToggleDrawer: (target: Exclude<DesktopDrawer, 'none'>) => void
  onNextMandatory: () => void
}

export function MapStage({
  desktopDrawer,
  onToggleDrawer,
  onNextMandatory,
}: MapStageProps) {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const startDialogueNode = useGameStore((s) => s.startDialogueNode)
  const endTurn = useGameStore((s) => s.endTurn)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)

  if (!pack || !state) return null

  const nodes = getAvailableNodesForTurn(state, pack)
  const pending = getPendingMandatoryCount(state, pack)
  const hoveredNode = nodes.find((n) => n.id === hoveredNodeId) ?? null

  const frontlineTone = (v: number) => (v <= 25 ? 'critical' : v <= 45 ? 'warn' : 'ok')
  const qingThreatOpacity = state.frontlines.liaodong <= 35 ? 0.96 : 0.78
  const chuangThreatOpacity = state.frontlines.zhongyuan <= 35 ? 0.96 : 0.78

  const nextActionLabel =
    pending.pendingNodes > 0
      ? `处理必议事件（剩 ${pending.pendingNodes} 件）`
      : pending.pendingMemorials > 0
        ? `批阅御案奏折（剩 ${pending.pendingMemorials} 份）`
        : '推进至下一季'

  return (
    <main className="map-stage suzerain-map-stage" aria-label="大明舆图沙盘">
      <div className="map-viewport-scroll">
        {/* Aspect-Locked 16:9 Detailed Ming Empire Cartography */}
        <div className="map-atlas-frame">
          <img
            src={mingMapImg}
            alt="大明两京十三省舆图"
            className="map-artwork-img"
            draggable={false}
          />

          {/* Interactive Geographic SVG Overlay */}
          <svg
            className="map-overlay-svg"
            viewBox="0 0 1600 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="labelHalo" x="-15%" y="-15%" width="130%" height="130%">
                <feDropShadow dx="0" dy="1" stdDeviation="1.8" floodColor="#ffffff" floodOpacity="0.96" />
              </filter>
            </defs>

            {REGION_WATERMARKS.map((r) => (
              <text
                key={r.name}
                x={r.x}
                y={r.y}
                textAnchor="middle"
                fill="#1e293b"
                fontSize="22"
                fontWeight="800"
                letterSpacing="6"
                opacity="0.34"
              >
                {r.name}
              </text>
            ))}

            {/* Qing Threat Vector */}
            {(() => {
              const qingDefeated = state.flags.includes('liaoxi_grand_victory')
              const qingChecked = state.flags.includes('songjin_victory') || state.flags.includes('shanhai_victory')
              const qingColor = qingDefeated ? '#0d9488' : qingChecked ? '#d97706' : '#dc2626'
              const qingText = qingDefeated
                ? '八旗败遁盛京'
                : qingChecked
                  ? '关外对峙 · 八旗受挫'
                  : '清军八旗'
              return (
                <g opacity={qingDefeated ? 0.85 : qingThreatOpacity}>
                  <path
                    d="M 1250 74 Q 1168 108 1052 164"
                    fill="none"
                    stroke={qingColor}
                    strokeWidth="5"
                    strokeDasharray="12 6"
                    className="threat-arc"
                  />
                  <polygon points="1038,170 1063,169 1055,153" fill={qingColor} />
                  <text
                    x="1216"
                    y="60"
                    textAnchor="middle"
                    fill={qingColor}
                    fontSize="20"
                    fontWeight="900"
                    filter="url(#labelHalo)"
                  >
                    {qingText}
                  </text>
                </g>
              )
            })()}

            {/* Chuang Army Vector (dynamically switches when Li Zicheng is crushed!) */}
            {state.flags.includes('li_zicheng_crushed') ? (
              <g opacity={0.92}>
                <path
                  d="M 620 510 Q 520 544 438 574"
                  fill="none"
                  stroke="#0d9488"
                  strokeWidth="5"
                  strokeDasharray="12 6"
                  className="threat-arc"
                />
                <polygon points="424,578 448,582 441,564" fill="#0d9488" />
                <text
                  x="430"
                  y="608"
                  textAnchor="middle"
                  fill="#0f766e"
                  fontSize="20"
                  fontWeight="900"
                  filter="url(#labelHalo)"
                >
                  闯军覆灭 · 中原平定
                </text>
              </g>
            ) : (
              <g opacity={chuangThreatOpacity}>
                <path
                  d="M 418 574 Q 504 544 620 510"
                  fill="none"
                  stroke="#dc2626"
                  strokeWidth="5"
                  strokeDasharray="12 6"
                  className="threat-arc"
                />
                <polygon points="635,506 613,503 619,520" fill="#dc2626" />
                <text
                  x="412"
                  y="606"
                  textAnchor="middle"
                  fill="#b91c1c"
                  fontSize="21"
                  fontWeight="900"
                  filter="url(#labelHalo)"
                >
                  闯军主力
                </text>
              </g>
            )}

            {/* Historical Cities & Passes */}
            {MING_CITIES.map((c) => (
              <g key={c.name} transform={`translate(${c.x}, ${c.y})`}>
                {c.capital ? (
                  <>
                    <rect x="-8" y="-8" width="16" height="16" fill="#dc2626" stroke="#ffffff" strokeWidth="2.4" />
                    <rect x="-3" y="-3" width="6" height="6" fill="#fef08a" />
                  </>
                ) : c.pass ? (
                  <polygon points="0,-8 8,0 0,8 -8,0" fill="#0f172a" stroke="#ffffff" strokeWidth="2" />
                ) : (
                  <circle r="5.5" fill="#1e293b" stroke="#ffffff" strokeWidth="2" />
                )}
                <text
                  x="13"
                  y="6"
                  fill={c.capital ? '#991b1b' : '#0f172a'}
                  fontSize={c.capital ? '21' : '16.5'}
                  fontWeight="900"
                  filter="url(#labelHalo)"
                >
                  {c.name}
                </text>
              </g>
            ))}
          </svg>

          {/* Large, Unmistakable Clickable Map Pins */}
          {nodes.map((node) => {
            const isCompleted = state.completedNodes.includes(node.id)
            const badgeKind = node.mandatory ? 'mandatory' : 'optional'
            return (
              <button
                key={node.id}
                id={`map-node-${node.id}`}
                type="button"
                className={`map-pin suzerain-pin ${isCompleted ? 'completed' : badgeKind}`}
                style={{ left: `${node.mapPos.x}%`, top: `${node.mapPos.y}%` }}
                disabled={isCompleted}
                onMouseEnter={() => setHoveredNodeId(node.id)}
                onMouseLeave={() => setHoveredNodeId(null)}
                onFocus={() => setHoveredNodeId(node.id)}
                onBlur={() => setHoveredNodeId(null)}
                onClick={() => {
                  setHoveredNodeId(null)
                  startDialogueNode(node.id)
                }}
              >
                <div className={`pin-medallion ${isCompleted ? 'completed' : badgeKind}`}>
                  {isCompleted ? <Check size={18} /> : nodeIcon(node.type)}
                </div>
                <div className={`pin-label compact ${isCompleted ? 'completed' : badgeKind}`}>
                  <span>{shortLocation(node.locationName)}</span>
                  {!isCompleted && (
                    <span className={`pin-mini-dot ${badgeKind}`}>
                      {node.mandatory ? '必议' : '密查'}
                    </span>
                  )}
                </div>
              </button>
            )
          })}

          {/* Crisp Hover Card */}
          {hoveredNode && !state.completedNodes.includes(hoveredNode.id) && (
            <div className="map-hover-card paper-surface" role="status">
              <div className="map-hover-head">
                <span className="map-hover-loc">{hoveredNode.locationName}</span>
                <span className={`pin-badge ${hoveredNode.mandatory ? 'mandatory' : 'optional'}`}>
                  {hoveredNode.mandatory ? '点击处理 · 必议' : `点击密查 · 1精力`}
                </span>
              </div>
              <div className="map-hover-title">{hoveredNode.title}</div>
              <p className="map-hover-summary">{hoveredNode.summary}</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Top-Left Frontline Status Card on Desktop Map */}
      <div className="map-float-frontlines" aria-label="边疆战线">
        <div className="float-fl-row">
          <span>辽东</span>
          <div className="float-fl-track">
            <div
              className={`frontline-fill ${frontlineTone(state.frontlines.liaodong)}`}
              style={{ width: `${state.frontlines.liaodong}%` }}
            />
          </div>
          <strong>{state.frontlines.liaodong}%</strong>
        </div>
        <div className="float-fl-row">
          <span>中原</span>
          <div className="float-fl-track">
            <div
              className={`frontline-fill ${frontlineTone(state.frontlines.zhongyuan)}`}
              style={{ width: `${state.frontlines.zhongyuan}%` }}
            />
          </div>
          <strong>{state.frontlines.zhongyuan}%</strong>
        </div>
        <div className="float-fl-corr">
          <span>贪墨损耗</span>
          <strong style={{ color: state.corruption >= 30 ? '#fbbf24' : '#5eead4' }}>
            {state.corruption}%
          </strong>
        </div>
      </div>

      {/* Mobile-only Big Tap-Friendly Event Cards */}
      <div className="mobile-node-list" aria-label="本季事件">
        {nodes.map((node) => {
          const isCompleted = state.completedNodes.includes(node.id)
          const badgeKind = node.mandatory ? 'mandatory' : 'optional'
          return (
            <button
              key={`mob-${node.id}`}
              type="button"
              className={`mobile-node-card ${isCompleted ? 'completed' : badgeKind}`}
              disabled={isCompleted}
              onClick={() => startDialogueNode(node.id)}
            >
              <div className="mobile-node-top">
                <span className="mobile-node-loc">
                  {shortLocation(node.locationName)} · {node.title.split('：')[1] ?? node.title}
                </span>
                <span className={`pin-badge ${isCompleted ? 'done' : badgeKind}`}>
                  {isCompleted ? '已决' : node.mandatory ? '必议 →' : '密查 · 1精力'}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* UNMISTAKABLE HIGH-CONTRAST BOTTOM COMMAND BAR (Desktop & Mobile) */}
      <div className="command-bar" aria-label="御政操作栏">
        {/* Desktop Big Drawer Action Buttons */}
        <div className="command-tools">
          <button
            id="btn-drawer-memorials"
            type="button"
            className={`cmd-btn ${desktopDrawer === 'memorials' ? 'active' : ''} ${pending.pendingMemorials > 0 ? 'attention' : ''}`}
            onClick={() => onToggleDrawer('memorials')}
          >
            <ScrollText size={17} />
            <span>批阅奏折</span>
            {pending.pendingMemorials > 0 && (
              <span className="cmd-badge">{pending.pendingMemorials}</span>
            )}
          </button>

          <button
            id="btn-drawer-decrees"
            type="button"
            className={`cmd-btn ${desktopDrawer === 'decrees' ? 'active' : ''}`}
            onClick={() => onToggleDrawer('decrees')}
          >
            <Scroll size={17} />
            <span>颁布诏书</span>
            <span className="cmd-sub-num">
              {state.activeDecrees.length}/{pack.decrees.length}
            </span>
          </button>

          <button
            id="btn-drawer-court"
            type="button"
            className={`cmd-btn ${desktopDrawer === 'court' ? 'active' : ''}`}
            onClick={() => onToggleDrawer('court')}
          >
            <Users size={17} />
            <span>朝局派系</span>
          </button>
        </div>

        {/* Big Unmistakable Primary Action Button — Guides player step-by-step OR advances turn! */}
        <div className="command-primary-group">
          {pending.total > 0 ? (
            <button
              id="btn-next-mandatory"
              type="button"
              className="primary-action-cta guide"
              onClick={onNextMandatory}
            >
              <PlayCircle size={18} />
              <span>{nextActionLabel}</span>
              <ArrowRight size={17} />
            </button>
          ) : (
            <button
              id="btn-end-turn"
              type="button"
              className="primary-action-cta ready"
              onClick={endTurn}
            >
              <span>推进至下一季</span>
              <ArrowRight size={18} />
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
