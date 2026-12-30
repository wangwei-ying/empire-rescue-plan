import { ScrollText, X } from 'lucide-react'
import { useGameStore } from '../engine/store'

const DISPOSITION_HINTS = {
  approve: '批红照办',
  reject: '朱笔驳回',
  table: '留中观望',
} as const

export function MemorialModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const activeMemorialId = useGameStore((s) => s.activeMemorialId)
  const closeMemorial = useGameStore((s) => s.closeMemorial)
  const resolveMemorial = useGameStore((s) => s.resolveMemorial)

  if (!pack || !state || !activeMemorialId) return null

  const memorial = pack.memorials.find((m) => m.id === activeMemorialId)
  if (!memorial) return null

  const dispositions = [
    { key: 'approve' as const, opt: memorial.options.approve },
    { key: 'reject' as const, opt: memorial.options.reject },
    { key: 'table' as const, opt: memorial.options.table },
  ]

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={memorial.title}>
      <div className="memorial-modal paper-surface">
        <header className="newspaper-masthead" style={{ padding: '14px 20px' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--cinnabar)', fontWeight: 700 }}>
              <ScrollText size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              {memorial.sender} · {memorial.senderTitle}
            </div>
            <h2 style={{ margin: '3px 0 0', fontSize: 18, color: 'var(--ink-primary)' }}>
              《{memorial.title}》
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--ink-primary)', borderColor: 'var(--border-paper)' }}
            onClick={closeMemorial}
            aria-label="关闭"
          >
            <X size={16} />
          </button>
        </header>

        <div className="memorial-body">
          <div className="memorial-quote">{memorial.content}</div>

          <div className="memorial-actions">
            {dispositions.map(({ key, opt }) => (
              <button
                key={key}
                id={`memorial-action-${key}`}
                type="button"
                className={`stamp-action-btn ${key}`}
                onClick={() => resolveMemorial(memorial.id, key)}
              >
                <span className="stamp-title">{opt.label}</span>
                <span style={{ fontSize: 11, color: 'var(--ink-secondary)' }}>
                  {DISPOSITION_HINTS[key]}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
