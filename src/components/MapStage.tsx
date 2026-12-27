import { useState } from 'react'
import {
  Check,
  Compass,
  Eye,
  Landmark,
  ShieldAlert,
  Sparkles,
  Swords,
} from 'lucide-react'
import {
  getAvailableNodesForTurn,
  getPendingMandatoryCount,
} from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'
import type { DialogueNode } from '../engine/schema'

function nodeIcon(type: DialogueNode['type']) {
  switch (type) {
    case 'military':
      return <Swords size={18} />
    case 'secret':
      return <Eye size={18} />
    case 'visit':
      return <Compass size={18} />
    default:
      return <Landmark size={18} />
  }
}

export function MapStage() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const startDialogueNode = useGameStore((s) => s.startDialogueNode)
  const endTurn = useGameStore((s) => s.endTurn)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)

  if (!pack || !state) return null

  const nodes = getAvailableNodesForTurn(state, pack)
  const pending = getPendingMandatoryCount(state, pack)
  const turnDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`
  const turnTitle = pack.config.turnTitles[state.turn - 1] ?? ''
  const hoveredNode = nodes.find((n) => n.id === hoveredNodeId) ?? null

  return (
    <main className="map-stage" aria-label="大明舆图沙盘">
      <div className="map-header-bar">
        <div className="map-season-title">
          <h2>
            {turnDate} · {turnTitle}
          </h2>
          <span>红标「必议」不耗精力；青标「密呈/暗访」耗 1 点额外精力，可自由取舍</span>
        </div>
        <div style={{ fontSize: 12, color: 'var(--gold)' }}>
          额外精力：{state.resources.actionPoints}
        </div>
      </div>

      {/* 12-Season Timeline — future chapters remain sealed */}
      <div className="season-timeline" aria-label="十二季时局">
        {pack.config.turnTitles.map((title, idx) => {
          const turnNum = idx + 1
          const status =
            turnNum < state.turn
              ? 'done'
              : turnNum === state.turn
                ? 'current'
                : 'future'
          const displayTitle = status === 'future' ? '未启' : title
          return (
            <div key={turnNum} className={`timeline-step ${status}`}>
              <span className="timeline-dot">{turnNum}</span>
              <span className="timeline-name">{displayTitle}</span>
            </div>
          )
        })}
      </div>

      <div className="map-canvas-wrap">
        {/* Antique Ming China Cartography SVG */}
        <svg
          className="map-svg"
          viewBox="0 0 1000 660"
          preserveAspectRatio="xMidYMid meet"
          aria-hidden="true"
        >
          <defs>
            <filter id="paperSoft">
              <feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="3" result="noise" />
              <feColorMatrix type="saturate" values="0" />
              <feBlend in="SourceGraphic" in2="noise" mode="multiply" />
            </filter>
            <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#cfc5ad" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#9aa7a3" stopOpacity="0.42" />
            </linearGradient>
          </defs>

          {/* Subtle Sea on East */}
          <path
            d="M 810 0 L 1000 0 L 1000 660 L 760 660 C 800 580 835 505 800 440 C 770 390 830 340 810 290 C 785 250 865 215 845 140 Z"
            fill="url(#seaGrad)"
          />

          {/* Decorative Cartographic Frame */}
          <rect
            x="18"
            y="18"
            width="964"
            height="624"
            fill="none"
            stroke="#8c6d42"
            strokeWidth="1.5"
            strokeOpacity="0.45"
          />
          <rect
            x="24"
            y="24"
            width="952"
            height="612"
            fill="none"
            stroke="#8c6d42"
            strokeWidth="0.7"
            strokeOpacity="0.32"
          />

          {/* Great Wall Line */}
          <path
            d="M 160 225 Q 320 205 470 218 T 745 170 L 820 142"
            fill="none"
            stroke="#7d4a31"
            strokeWidth="3.5"
            strokeDasharray="9 5"
            strokeOpacity="0.65"
          />
          <text x="275" y="196" fill="#6b442a" fontSize="13" letterSpacing="4" opacity="0.7">
            九 边 长 城 防 线
          </text>

          {/* Yellow River */}
          <path
            d="M 120 350 Q 250 280 345 340 T 555 378 Q 665 385 785 330"
            fill="none"
            stroke="#7f8c7a"
            strokeWidth="4"
            strokeOpacity="0.52"
          />
          <text x="412" y="346" fill="#5e6858" fontSize="12" letterSpacing="3" opacity="0.75">
            黄 河
          </text>

          {/* Yangtze River */}
          <path
            d="M 140 520 Q 320 495 495 512 T 812 465"
            fill="none"
            stroke="#6e8687"
            strokeWidth="5"
            strokeOpacity="0.52"
          />
          <text x="455" y="534" fill="#4f6466" fontSize="12" letterSpacing="4" opacity="0.78">
            长 江 天 堑
          </text>

          {/* Grand Canal */}
          <path
            d="M 595 255 Q 645 360 695 462 L 735 535"
            fill="none"
            stroke="#7e6f54"
            strokeWidth="2.2"
            strokeDasharray="4 4"
            strokeOpacity="0.6"
          />
          <text x="646" y="405" fill="#69583e" fontSize="11" letterSpacing="2" opacity="0.7">
            京杭漕运
          </text>

          {/* Stylized Ink Mountain Peaks */}
          <g fill="none" stroke="#7c6850" strokeWidth="1.4" strokeOpacity="0.45">
            <path d="M 270 385 L 295 345 L 320 385 M 298 385 L 322 355 L 348 385" />
            <path d="M 465 255 L 492 222 L 518 255 M 498 255 L 520 232 L 542 255" />
            <path d="M 730 130 L 755 96 L 780 130" />
            <path d="M 210 470 L 238 432 L 266 470" />
          </g>

          {/* Threat Vectors: Qing in NE & Li Zicheng in West/Central */}
          <g opacity="0.82">
            <path
              d="M 910 95 L 825 148"
              stroke="#a62b22"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <polygon points="818,153 833,150 826,139" fill="#a62b22" />
            <text x="842" y="84" fill="#8f221a" fontSize="14" fontWeight="700">
              后金 · 八旗压境
            </text>
          </g>

          <g opacity="0.82">
            <path
              d="M 190 420 L 312 374"
              stroke="#a62b22"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />
            <polygon points="320,371 304,370 309,382" fill="#a62b22" />
            <text x="122" y="446" fill="#8f221a" fontSize="14" fontWeight="700">
              李自成 · 闯军势炽
            </text>
          </g>

          {/* Major Region Watermarks */}
          <text x="565" y="232" fill="#3a281d" fontSize="16" fontWeight="900" letterSpacing="4" opacity="0.85">
            北 京 · 紫 禁 城
          </text>
          <text x="772" y="200" fill="#4f3b2c" fontSize="13" fontWeight="700" opacity="0.75">
            山海关 / 宁锦
          </text>
          <text x="308" y="410" fill="#4f3b2c" fontSize="13" fontWeight="700" opacity="0.75">
            陕 西 · 潼 关
          </text>
          <text x="455" y="418" fill="#4f3b2c" fontSize="13" fontWeight="700" opacity="0.72">
            河 南 中 原
          </text>
          <text x="688" y="518" fill="#4f3b2c" fontSize="14" fontWeight="700" opacity="0.78">
            江 南 · 南 京 留 都
          </text>

          {/* Antique Cartouche in Bottom Left */}
          <g transform="translate(52, 542)">
            <rect
              x="0"
              y="0"
              width="196"
              height="74"
              rx="4"
              fill="#f3e9d4"
              fillOpacity="0.85"
              stroke="#8a6a35"
              strokeWidth="1.2"
            />
            <text x="14" y="26" fill="#2b1e16" fontSize="14" fontWeight="900" letterSpacing="3">
              大明两京十三省舆图
            </text>
            <text x="14" y="48" fill="#6b5642" fontSize="11">
              崇祯御览军政沙盘 · {turnDate}
            </text>
            <text x="14" y="64" fill="#9e2a22" fontSize="11" fontWeight="700">
              辽东 {state.frontlines.liaodong}% · 中原 {state.frontlines.zhongyuan}%
            </text>
          </g>
        </svg>

        {/* Interactive Node Pins */}
        {nodes.map((node) => {
          const isCompleted = state.completedNodes.includes(node.id)
          const badgeKind = node.mandatory ? 'mandatory' : 'optional'
          return (
            <button
              key={node.id}
              id={`map-node-${node.id}`}
              type="button"
              className="map-pin"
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
              <div
                className={`pin-medallion ${isCompleted ? 'completed' : badgeKind}`}
              >
                {isCompleted ? <Check size={16} /> : nodeIcon(node.type)}
              </div>
              <div className={`pin-label ${isCompleted ? 'completed' : ''}`}>
                <span>{node.locationName}</span>
                {!isCompleted && (
                  <span className={`pin-badge ${badgeKind}`}>
                    {node.mandatory
                      ? '必议'
                      : `${
                          node.type === 'secret'
                            ? '密呈'
                            : node.type === 'visit'
                              ? '暗访'
                              : '可选'
                        } · ${node.apCost}精力`}
                  </span>
                )}
              </div>
            </button>
          )
        })}

        {/* Antique Xuan-paper Map Pin Preview Card */}
        {hoveredNode && !state.completedNodes.includes(hoveredNode.id) && (
          <div className="map-hover-card paper-surface" role="status">
            <div className="map-hover-head">
              <span className="map-hover-loc">{hoveredNode.locationName}</span>
              <span className={`pin-badge ${hoveredNode.mandatory ? 'mandatory' : 'optional'}`}>
                {hoveredNode.mandatory ? '本季必议 · 不耗精力' : `选做密议 · 耗 ${hoveredNode.apCost} 精力`}
              </span>
            </div>
            <div className="map-hover-title">{hoveredNode.title}</div>
            <p className="map-hover-summary">{hoveredNode.summary}</p>
          </div>
        )}
      </div>

      {/* Mobile-only thumb-friendly Event Action Cards (hidden on desktop) */}
      <div className="mobile-node-list" aria-label="本季朝政事件列表">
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
                  {node.locationName} · {node.title.split('：')[1] ?? node.title}
                </span>
                <span className={`pin-badge ${isCompleted ? 'done' : badgeKind}`}>
                  {isCompleted
                    ? '已决'
                    : node.mandatory
                      ? '必议'
                      : `${node.type === 'secret' ? '密呈' : node.type === 'visit' ? '暗访' : '可选'} · 1精力`}
                </span>
              </div>
              <div className="mobile-node-sub">{node.summary}</div>
            </button>
          )
        })}
      </div>

      {/* Bottom Action Dock */}
      <div className="map-footer-dock">
        <div className="dock-status">
          {pending.total > 0 ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ShieldAlert size={15} color="#e6a89c" />
              尚余 <strong>{pending.pendingNodes}</strong> 件必议朝政、
              <strong>{pending.pendingMemorials}</strong> 份御案奏折未决（选做节点可随时或燃命探索）
            </span>
          ) : (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#a7e3d4' }}>
              <Sparkles size={15} />
              本季必议要务均已裁决！你仍可颁布右侧《皇家诏书》或探索剩余情报，随后进入回合结算。
            </span>
          )}
        </div>

        <button
          id="btn-end-turn"
          type="button"
          className="primary-seal-btn"
          disabled={pending.total > 0}
          onClick={endTurn}
        >
          结束本回合 · 结算国运
        </button>
      </div>
    </main>
  )
}
