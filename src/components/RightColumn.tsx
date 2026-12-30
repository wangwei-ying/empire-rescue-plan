import { useState } from 'react'
import { CheckCircle2, Scroll, Users, X } from 'lucide-react'
import {
  FACTION_NAMES,
  getCompassArchetype,
  getFactionAttitude,
} from '../engine/fogOfWar'
import { useGameStore } from '../engine/store'
import type { Decree, DecreeCategory, FactionId } from '../engine/schema'

const CATEGORY_LABELS: Record<'all' | DecreeCategory, string> = {
  all: '全部',
  economy: '财赋',
  military: '军务',
  court: '朝政',
  secret: '密令',
}

function formatPerTurnYield(d: Decree): string | null {
  const pt = d.perTurnEffects
  const items: string[] = []
  if (pt.budget) items.push(`国库${pt.budget > 0 ? '+' : ''}${pt.budget}/季`)
  if (pt.authority) items.push(`权威${pt.authority > 0 ? '+' : ''}${pt.authority}/季`)
  if (pt.stability) items.push(`民心${pt.stability > 0 ? '+' : ''}${pt.stability}/季`)
  if (pt.military) items.push(`军备${pt.military > 0 ? '+' : ''}${pt.military}/季`)
  if (pt.liaodong) items.push(`辽东+${pt.liaodong}%`)
  if (pt.zhongyuan) items.push(`中原+${pt.zhongyuan}%`)
  return items.length > 0 ? items.join(' · ') : null
}

export function RightColumn({
  forcedTab,
  onSwitchTab,
  onClose,
}: {
  forcedTab?: 'decrees' | 'factions'
  onSwitchTab?: (next: 'decrees' | 'factions') => void
  onClose?: () => void
}) {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const enactDecree = useGameStore((s) => s.enactDecree)
  const [internalTab, setInternalTab] = useState<'decrees' | 'factions'>('decrees')
  const [category, setCategory] = useState<'all' | DecreeCategory>('all')

  const tab = forcedTab ?? internalTab
  const setTab = (next: 'decrees' | 'factions') => {
    setInternalTab(next)
    onSwitchTab?.(next)
  }

  if (!pack || !state) return null

  const filteredDecrees =
    category === 'all'
      ? pack.decrees
      : pack.decrees.filter((d) => d.category === category)

  const archetype = getCompassArchetype(
    state.compass.central,
    state.compass.pragmatic,
  )

  return (
    <aside className="side-column right" aria-label="皇家诏书与朝局">
      <div className="tab-bar">
        <button
          id="tab-decrees"
          type="button"
          className={`tab-btn ${tab === 'decrees' ? 'active' : ''}`}
          onClick={() => setTab('decrees')}
        >
          <Scroll size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          诏书 ({state.activeDecrees.length}/{pack.decrees.length})
        </button>
        <button
          id="tab-factions"
          type="button"
          className={`tab-btn ${tab === 'factions' ? 'active' : ''}`}
          onClick={() => setTab('factions')}
        >
          <Users size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
          朝局
        </button>
        {onClose && (
          <button
            type="button"
            className="icon-btn drawer-close-btn tab-close"
            onClick={onClose}
            aria-label="收起侧栏"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="column-scroll">
        {tab === 'decrees' ? (
          <>
            <div className="decree-filter-row">
              {(['all', 'economy', 'military', 'court', 'secret'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`filter-chip ${category === cat ? 'active' : ''}`}
                    onClick={() => setCategory(cat)}
                  >
                    {CATEGORY_LABELS[cat]}
                  </button>
                ),
              )}
            </div>

            {filteredDecrees.map((decree) => {
              const isEnacted = state.activeDecrees.includes(decree.id)
              const canAfford =
                state.resources.authority >= decree.cost.authority &&
                (decree.cost.budget === 0 ||
                  state.resources.budget - decree.cost.budget >= -5)
              const yieldText = formatPerTurnYield(decree)

              return (
                <article
                  key={decree.id}
                  className={`decree-card compact ${isEnacted ? 'enacted' : ''}`}
                >
                  <div className="decree-header">
                    <span className="decree-name">《{decree.name}》</span>
                    <div className="decree-costs">
                      {decree.cost.authority > 0 && (
                        <span className="cost-chip">威 {decree.cost.authority}</span>
                      )}
                      {decree.cost.budget > 0 && (
                        <span className="cost-chip">库 {decree.cost.budget}</span>
                      )}
                    </div>
                  </div>
                  <p className="decree-desc">{decree.desc}</p>
                  <div className="decree-meta-line">
                    {yieldText && <span className="decree-yield">{yieldText}</span>}
                    <span className="decree-warning">⚠ {decree.backlashWarning}</span>
                  </div>

                  {isEnacted ? (
                    <div className="enacted-stamp">
                      <CheckCircle2 size={12} /> 已颁行
                    </div>
                  ) : (
                    <button
                      id={`enact-${decree.id}`}
                      type="button"
                      className="enact-btn"
                      disabled={!canAfford || state.phase !== 'action'}
                      onClick={() => enactDecree(decree.id)}
                    >
                      {canAfford ? '钤印颁诏' : '资源不足'}
                    </button>
                  )}
                </article>
              )
            })}
          </>
        ) : (
          <>
            <section className="section-card">
              <h3 className="section-title">四方派系</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                {(Object.keys(FACTION_NAMES) as FactionId[]).map((fid) => {
                  const att = getFactionAttitude(state.factions[fid])
                  return (
                    <div key={fid} className="faction-row compact">
                      <div className="faction-top">
                        <span className="faction-name">{FACTION_NAMES[fid].name}</span>
                        <span className={`attitude-badge ${att.tone}`}>
                          {att.label}
                        </span>
                      </div>
                      <div className="faction-hint-line">{att.hint}</div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="section-card">
              <h3 className="section-title">帝王风范</h3>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>
                {archetype.title}
              </div>
              <p style={{ margin: '0 0 8px', fontSize: 12, color: '#d4c6b1', lineHeight: 1.5 }}>
                {archetype.desc}
              </p>
              <div style={{ fontSize: 11, color: 'var(--ink-light-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>集权 {state.compass.central >= 0 ? `+${state.compass.central}` : state.compass.central}</span>
                <span>务实 {state.compass.pragmatic >= 0 ? `+${state.compass.pragmatic}` : state.compass.pragmatic}</span>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  )
}
