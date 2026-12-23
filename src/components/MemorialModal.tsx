import { ScrollText, X } from 'lucide-react'
import { formatVisibleEffectTags } from '../engine/effects'
import { useGameStore } from '../engine/store'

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
        <header className="newspaper-masthead" style={{ padding: '14px 22px' }}>
          <div>
            <div style={{ fontSize: 12, color: 'var(--cinnabar)', fontWeight: 700 }}>
              <ScrollText size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              御前题本 · {memorial.sender}（{memorial.senderTitle}）
            </div>
            <h2 style={{ margin: '3px 0 0', fontSize: 19, color: 'var(--ink-primary)' }}>
              《{memorial.title}》
            </h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--ink-primary)', borderColor: 'var(--border-paper)' }}
            onClick={closeMemorial}
            aria-label="暂缓批阅"
          >
            <X size={16} />
          </button>
        </header>

        <div className="memorial-body">
          <div className="memorial-quote">{memorial.content}</div>

          <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            请陛下朱笔裁决（批红 / 驳回 / 留中不发）：
          </div>

          <div className="memorial-actions">
            {dispositions.map(({ key, opt }) => {
              const tags = formatVisibleEffectTags(opt.effects)
              return (
                <button
                  key={key}
                  id={`memorial-action-${key}`}
                  type="button"
                  className={`stamp-action-btn ${key}`}
                  onClick={() => resolveMemorial(memorial.id, key)}
                >
                  <span className="stamp-title">{opt.label}</span>
                  <div className="effect-tags-row" style={{ justifyContent: 'center' }}>
                    {tags.length > 0 ? (
                      tags.map((t, i) => (
                        <span key={i} className={`effect-tag ${t.tone}`}>
                          {t.label}
                        </span>
                      ))
                    ) : (
                      <span className="effect-tag neutral">暂不表态</span>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
