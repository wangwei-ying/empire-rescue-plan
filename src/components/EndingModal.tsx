import { RotateCcw } from 'lucide-react'
import { getCompassArchetype } from '../engine/fogOfWar'
import { useGameStore } from '../engine/store'

export function EndingModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const resetGame = useGameStore((s) => s.resetGame)

  if (!pack || !state || state.phase !== 'ending') return null

  const ending =
    pack.endings.find((e) => e.id === state.endingId) ?? pack.endings[0]
  const archetype = getCompassArchetype(
    state.compass.central,
    state.compass.pragmatic,
  )

  // Map central (-10..10) to y (180..20), pragmatic (-10..10) to x (20..180)
  const dotX = 100 + (state.compass.pragmatic / 10) * 76
  const dotY = 100 - (state.compass.central / 10) * 76

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="终局清算与崇祯实录">
      <div className="resolution-modal paper-surface" style={{ width: 'min(860px, 95vw)' }}>
        <header className="newspaper-masthead">
          <div>
            <div style={{ fontSize: 12, color: 'var(--cinnabar)', fontWeight: 700, letterSpacing: '0.1em' }}>
              {ending.subtitle}
            </div>
            <h2 className="masthead-title" style={{ fontSize: 24, marginTop: 4 }}>
              {ending.title}
            </h2>
          </div>
          <div className="imperial-seal" style={{ width: 46, height: 46, fontSize: 14 }}>
            实录
          </div>
        </header>

        <div className="resolution-scroll">
          <div className="speech-box" style={{ fontSize: 15.5 }}>
            {ending.epilogue}
          </div>

          <div className="ledger-grid">
            {/* 政治光谱象限图 */}
            <div className="ledger-box" style={{ alignItems: 'center' }}>
              <h4 style={{ width: '100%' }}>帝王政治光谱：{archetype.title}</h4>
              <svg width="248" height="206" viewBox="-24 -4 248 208" aria-label="帝王政治光谱坐标">
                <rect x="20" y="20" width="160" height="160" fill="#efe4cf" stroke="#8a6a35" strokeWidth="1" />
                <line x1="100" y1="20" x2="100" y2="180" stroke="#8a6a35" strokeDasharray="3 3" />
                <line x1="20" y1="100" x2="180" y2="100" stroke="#8a6a35" strokeDasharray="3 3" />
                <text x="100" y="12" textAnchor="middle" fontSize="11.5" fill="#58483a">铁血集权</text>
                <text x="100" y="196" textAnchor="middle" fontSize="11.5" fill="#58483a">妥协分权</text>
                <text x="12" y="104" textAnchor="end" fontSize="11.5" fill="#58483a">礼法</text>
                <text x="188" y="104" textAnchor="start" fontSize="11.5" fill="#58483a">务实</text>
                <circle cx={dotX} cy={dotY} r="7" fill="#a62b22" stroke="#fdf6e9" strokeWidth="2" />
              </svg>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-secondary)', textAlign: 'center', lineHeight: 1.55 }}>
                {archetype.desc}
              </p>
            </div>

            {/* 终局国势快照 */}
            <div className="ledger-box">
              <h4>终局国势总览</h4>
              <div className="ledger-row"><span>真实国库</span><strong>{state.resources.budget}</strong></div>
              <div className="ledger-row"><span>皇家权威</span><strong>{state.resources.authority} / 10</strong></div>
              <div className="ledger-row"><span>民心稳定</span><strong>{state.resources.stability} / 10</strong></div>
              <div className="ledger-row"><span>军备战力</span><strong>{state.resources.military} / 10</strong></div>
              <div className="ledger-row"><span>官僚贪墨损耗率</span><strong>{state.corruption}%</strong></div>
              <div className="ledger-row"><span>辽东防线 / 中原防线</span><strong>{state.frontlines.liaodong}% / {state.frontlines.zhongyuan}%</strong></div>
              <div className="ledger-row"><span>已颁布《皇家诏书》</span><strong>{state.activeDecrees.length} 道</strong></div>
              <div className="ledger-row"><span>已引爆延迟暗雷</span><strong>{state.triggeredIds.length} 起</strong></div>
            </div>
          </div>

          <div>
            <h4 style={{ margin: '0 0 10px', fontSize: 15, color: 'var(--ink-primary)' }}>
              《崇祯实录》全本编年（共 {state.chronicle.length} 条）
            </h4>
            <div className="chronicle-list">
              {state.chronicle.map((item, idx) => (
                <div key={idx} className={`chronicle-item ${item.category}`}>
                  <div className="chronicle-meta">
                    第 {item.turn} 回合 · {item.dateLabel}
                  </div>
                  <div className="chronicle-title">{item.title}</div>
                  <div className="chronicle-summary">{item.summary}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <footer className="modal-footer-paper">
          <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            尝试不同情报路线（乾清宫密呈 / 正阳门暗访 / 东厂蜡丸），可打出截然不同的历史走向。
          </span>
          <button
            id="btn-ending-restart"
            type="button"
            className="primary-seal-btn"
            onClick={resetGame}
          >
            <RotateCcw size={15} /> 再启乾坤（重开一局）
          </button>
        </footer>
      </div>
    </div>
  )
}
