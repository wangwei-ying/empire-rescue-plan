import { BookOpen, X } from 'lucide-react'
import { useGameStore } from '../engine/store'

export function ChronicleModal() {
  const state = useGameStore((s) => s.state)
  const chronicleOpen = useGameStore((s) => s.chronicleOpen)
  const closeChronicle = useGameStore((s) => s.closeChronicle)

  if (!state || !chronicleOpen) return null

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="崇祯实录">
      <div className="resolution-modal paper-surface" style={{ width: 'min(700px, 94vw)' }}>
        <header className="newspaper-masthead" style={{ padding: '14px 22px' }}>
          <div>
            <h2 className="masthead-title" style={{ fontSize: 20 }}>
              <BookOpen size={18} style={{ verticalAlign: '-3px', marginRight: 7 }} />
              《崇祯实录》起居注
            </h2>
            <div className="masthead-sub">
              记录御前每一道朱批、密议、诏书与延迟引爆的暗雷
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--ink-primary)', borderColor: 'var(--border-paper)' }}
            onClick={closeChronicle}
            aria-label="关闭实录"
          >
            <X size={16} />
          </button>
        </header>

        <div className="resolution-scroll">
          <div className="chronicle-list">
            {[...state.chronicle].reverse().map((item, idx) => (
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
    </div>
  )
}
