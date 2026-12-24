import { useState } from 'react'
import { CheckCircle2, Scroll, Users } from 'lucide-react'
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
  if (pt.budget) items.push(`国库 ${pt.budget > 0 ? '+' : ''}${pt.budget}/回合`)
  if (pt.authority) items.push(`权威 ${pt.authority > 0 ? '+' : ''}${pt.authority}/回合`)
  if (pt.stability) items.push(`民心 ${pt.stability > 0 ? '+' : ''}${pt.stability}/回合`)
  if (pt.military) items.push(`军备 ${pt.military > 0 ? '+' : ''}${pt.military}/回合`)
  if (pt.liaodong) items.push(`辽东 +${pt.liaodong}%/回合`)
  if (pt.zhongyuan) items.push(`中原 +${pt.zhongyuan}%/回合`)
  return items.length > 0 ? items.join(' · ') : null
}

export function RightColumn({ forcedTab }: { forcedTab?: 'decrees' | 'factions' }) {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const enactDecree = useGameStore((s) => s.enactDecree)
  const [internalTab, setInternalTab] = useState<'decrees' | 'factions'>('decrees')
  const [category, setCategory] = useState<'all' | DecreeCategory>('all')

  const tab = forcedTab ?? internalTab
  const setTab = (next: 'decrees' | 'factions') => setInternalTab(next)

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
    <aside className="side-column right" aria-label="皇家诏书与朝野风向">
      <div className="tab-bar">
        <button
          id="tab-decrees"
          type="button"
          className={`tab-btn ${tab === 'decrees' ? 'active' : ''}`}
          onClick={() => setTab('decrees')}
        >
          <Scroll size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          皇家诏书 ({state.activeDecrees.length}/{pack.decrees.length})
        </button>
        <button
          id="tab-factions"
          type="button"
          className={`tab-btn ${tab === 'factions' ? 'active' : ''}`}
          onClick={() => setTab('factions')}
        >
          <Users size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
          朝野风向
        </button>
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
                  className={`decree-card ${isEnacted ? 'enacted' : ''}`}
                >
                  <div className="decree-header">
                    <span className="decree-name">《{decree.name}》</span>
                    <div className="decree-costs">
                      {decree.cost.authority > 0 && (
                        <span className="cost-chip">权威 {decree.cost.authority}</span>
                      )}
                      {decree.cost.budget > 0 && (
                        <span className="cost-chip">国库 {decree.cost.budget}</span>
                      )}
                    </div>
                  </div>
                  <p className="decree-desc">{decree.desc}</p>
                  {yieldText && (
                    <div className="decree-yield">持续收益：{yieldText}</div>
                  )}
                  <div className="decree-warning">反噬警示：{decree.backlashWarning}</div>

                  {isEnacted ? (
                    <div className="enacted-stamp">
                      <CheckCircle2 size={13} /> 已钤印颁行
                    </div>
                  ) : (
                    <button
                      id={`enact-${decree.id}`}
                      type="button"
                      className="enact-btn"
                      disabled={!canAfford || state.phase !== 'action'}
                      onClick={() => enactDecree(decree.id)}
                    >
                      {canAfford ? '钤印颁布此诏' : '权威或国库不足'}
                    </button>
                  )}
                </article>
              )
            })}
          </>
        ) : (
          <>
            <section className="section-card">
              <h3 className="section-title">四方派系风向（暗值隐匿）</h3>
              <p style={{ margin: '0 0 10px', fontSize: 11.5, color: 'var(--ink-light-muted)', lineHeight: 1.5 }}>
                朝臣之心莫测，仅可从言行舆论窥见端倪。若某方跌入「怨望谋逆」，必酿大祸。
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(Object.keys(FACTION_NAMES) as FactionId[]).map((fid) => {
                  const att = getFactionAttitude(state.factions[fid])
                  return (
                    <div key={fid} className="faction-row">
                      <div className="faction-top">
                        <div>
                          <div className="faction-name">{FACTION_NAMES[fid].name}</div>
                          <div className="faction-role">{FACTION_NAMES[fid].role}</div>
                        </div>
                        <span className={`attitude-badge ${att.tone}`}>
                          {att.label}
                        </span>
                      </div>
                      <div style={{ fontSize: 11, color: '#c4b59f' }}>{att.hint}</div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="section-card">
              <h3 className="section-title">帝王政治画像</h3>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>
                {archetype.title}
              </div>
              <p style={{ margin: '0 0 10px', fontSize: 12, color: '#d4c6b1', lineHeight: 1.55 }}>
                {archetype.desc}
              </p>
              <div style={{ fontSize: 11.5, color: 'var(--ink-light-muted)', display: 'flex', justifyContent: 'space-between' }}>
                <span>集权倾向：{state.compass.central >= 0 ? `+${state.compass.central}` : state.compass.central}</span>
                <span>务实倾向：{state.compass.pragmatic >= 0 ? `+${state.compass.pragmatic}` : state.compass.pragmatic}</span>
              </div>
            </section>
          </>
        )}
      </div>
    </aside>
  )
}
