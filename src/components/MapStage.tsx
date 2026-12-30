import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Compass,
  Eye,
  Landmark,
  ScrollText,
  Swords,
} from 'lucide-react'
import mingMapImg from '../assets/ming_empire_map.jpg'
import {
  getAvailableNodesForTurn,
  getPendingMandatoryCount,
} from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'
import type { DialogueNode } from '../engine/schema'

function nodeIcon(type: DialogueNode['type']) {
  switch (type) {
    case 'military':
      return <Swords size={16} />
    case 'secret':
      return <Eye size={16} />
    case 'visit':
      return <Compass size={16} />
    default:
      return <Landmark size={16} />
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

export function MapStage({ onOpenMemorials }: { onOpenMemorials: () => void }) {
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
  const qingThreatOpacity = state.frontlines.liaodong <= 35 ? 0.96 : 0.72
  const chuangThreatOpacity = state.frontlines.zhongyuan <= 35 ? 0.96 : 0.72

  return (
    <main className="map-stage suzerain-map-stage" aria-label="大明舆图沙盘">
      <div className="map-viewport-scroll">
        {/* Aspect-Locked 16:9 Ming Empire Cartographic Atlas */}
        <div className="map-atlas-frame">
          <img
            src={mingMapImg}
            alt="大明两京十三省舆图"
            className="map-artwork-img"
            draggable={false}
          />

          {/* Interactive Geographic SVG Overlay (1:1 coordinate lock) */}
          <svg
            className="map-overlay-svg"
            viewBox="0 0 1600 900"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="labelHalo" x="-10%" y="-10%" width="120%" height="120%">
                <feDropShadow dx="0" dy="1" stdDeviation="1.4" floodColor="#f4ead6" floodOpacity="0.92" />
              </filter>
            </defs>

            {/* Subtle Regional Watermarks */}
            {REGION_WATERMARKS.map((r) => (
              <text
                key={r.name}
                x={r.x}
                y={r.y}
                textAnchor="middle"
                fill="#523f2c"
                fontSize="20"
                fontWeight="700"
                letterSpacing="6"
                opacity="0.34"
              >
                {r.name}
              </text>
            ))}

            {/* Qing Threat Vector (Northeast) */}
            <g opacity={qingThreatOpacity}>
              <path
                d="M 1250 74 Q 1168 108 1052 164"
                fill="none"
                stroke="#9e241c"
                strokeWidth="4"
                strokeDasharray="10 6"
                className="threat-arc"
              />
              <polygon points="1040,170 1062,169 1054,154" fill="#9e241c" />
              <text
                x="1226"
                y="62"
                textAnchor="middle"
                fill="#8a1d16"
                fontSize="18"
                fontWeight="800"
                filter="url(#labelHalo)"
              >
                清军八旗
              </text>
            </g>

            {/* Chuang Army Threat Vector (West / Central) */}
            <g opacity={chuangThreatOpacity}>
              <path
                d="M 418 574 Q 504 544 620 510"
                fill="none"
                stroke="#9e241c"
                strokeWidth="4"
                strokeDasharray="10 6"
                className="threat-arc"
              />
              <polygon points="634,506 613,504 619,519" fill="#9e241c" />
              <text
                x="412"
                y="602"
                textAnchor="middle"
                fill="#8a1d16"
                fontSize="18"
                fontWeight="800"
                filter="url(#labelHalo)"
              >
                闯军主力
              </text>
            </g>

            {/* Historical City & Pass Markers */}
            {MING_CITIES.map((c) => (
              <g key={c.name} transform={`translate(${c.x}, ${c.y})`}>
                {c.capital ? (
                  <>
                    <rect
                      x="-7"
                      y="-7"
                      width="14"
                      height="14"
                      fill="#a62b22"
                      stroke="#fdf6e9"
                      strokeWidth="2"
                    />
                    <rect
                      x="-3"
                      y="-3"
                      width="6"
                      height="6"
                      fill="#f5d592"
                    />
                  </>
                ) : c.pass ? (
                  <polygon
                    points="0,-7 7,0 0,7 -7,0"
                    fill="#5c3621"
                    stroke="#f7ebd4"
                    strokeWidth="1.6"
                  />
                ) : (
                  <circle
                    r="4.5"
                    fill="#3a281d"
                    stroke="#f7ebd4"
                    strokeWidth="1.6"
                  />
                )}
                <text
                  x="11"
                  y="5"
                  fill={c.capital ? '#7a1912' : '#2f2117'}
                  fontSize={c.capital ? '18' : '14.5'}
                  fontWeight={c.capital ? '900' : '700'}
                  filter="url(#labelHalo)"
                >
                  {c.name}
                </text>
              </g>
            ))}
          </svg>

          {/* Interactive Suzerain Circular Wax-Seal Pins */}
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
                  {isCompleted ? <Check size={15} /> : nodeIcon(node.type)}
                </div>
                <div className={`pin-label compact ${isCompleted ? 'completed' : ''}`}>
                  <span>{shortLocation(node.locationName)}</span>
                </div>
              </button>
            )
          })}

          {/* Floating Suzerain Pin Tooltip (on hover/focus) */}
          {hoveredNode && !state.completedNodes.includes(hoveredNode.id) && (
            <div className="map-hover-card paper-surface" role="status">
              <div className="map-hover-head">
                <span className="map-hover-loc">{hoveredNode.locationName}</span>
                <span className={`pin-badge ${hoveredNode.mandatory ? 'mandatory' : 'optional'}`}>
                  {hoveredNode.mandatory ? '必议' : `密查 · ${hoveredNode.apCost}精力`}
                </span>
              </div>
              <div className="map-hover-title">{hoveredNode.title}</div>
              <p className="map-hover-summary">{hoveredNode.summary}</p>
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom-Left Frontline & Corruption Mini-HUD (Desktop) */}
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
        <div className="float-fl-corr" title="官僚贪墨损耗率">
          <span>贪墨损耗</span>
          <strong style={{ color: state.corruption >= 30 ? '#f0b27a' : '#9be0ce' }}>
            {state.corruption}%
          </strong>
        </div>
      </div>

      {/* Mobile-only Compact Event Cards */}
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
                  {isCompleted ? '已决' : node.mandatory ? '必议' : '1精力'}
                </span>
              </div>
            </button>
          )
        })}
      </div>

      {/* Floating Bottom-Center Suzerain Action Dock */}
      <div className="map-footer-dock suzerain-dock">
        <div className="dock-status compact">
          {pending.total > 0 ? (
            <>
              <span className="dock-chip">
                必议 <strong>{pending.pendingNodes}</strong>
              </span>
              {pending.pendingMemorials > 0 && (
                <button
                  type="button"
                  className="dock-chip clickable"
                  onClick={onOpenMemorials}
                >
                  <ScrollText size={12} /> 待批奏折 <strong>{pending.pendingMemorials}</strong>
                </button>
              )}
            </>
          ) : (
            <span className="dock-chip ready">本季必议已决</span>
          )}
        </div>

        <button
          id="btn-end-turn"
          type="button"
          className="primary-seal-btn dock-next-btn"
          disabled={pending.total > 0}
          onClick={endTurn}
        >
          推进下季 <ArrowRight size={15} />
        </button>
      </div>
    </main>
  )
}
