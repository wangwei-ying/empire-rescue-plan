import { useState } from 'react'
import { Archive, CheckCircle2, Eye, Newspaper, Users, X } from 'lucide-react'
import { PORTRAIT_MAP } from '../assets/portraits'
import { FACTION_NAMES } from '../engine/fogOfWar'
import { evaluateCondition } from '../engine/condition'
import { useGameStore } from '../engine/store'
import type { FactionId, NewspaperOutlet } from '../engine/schema'

const FOG_DOSSIER_ITEMS = [
  { key: 'budget', title: '太仓银库实存账目', hint: '乾清宫东厂密呈 或 《锦衣卫清查太仓诏》' },
  { key: 'henan_famine', title: '河南蝗旱与流民真相', hint: '第 1 回合微服暗访正阳门外粥棚' },
  { key: 'liaodong_troops', title: '关宁铁骑与盛京蜡丸', hint: '第 2 回合亲查东厂秘档库' },
  { key: 'capital_plague', title: '京师疙瘩瘟真实疫源', hint: '第 3 回合暗访外城义庄 或 《京师防疫施药诏》' },
  { key: 'shanxi_loyalty', title: '大同宣府内奸花名册', hint: '第 5 回合北镇抚司密查 或 《晋北密探清奸诏》' },
]

export function DossierModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const dossierOpen = useGameStore((s) => s.dossierOpen)
  const closeDossier = useGameStore((s) => s.closeDossier)
  const [tab, setTab] = useState<'cast' | 'press' | 'fog'>('cast')
  const [selectedTurn, setSelectedTurn] = useState<number>(1)

  if (!pack || !state || !dossierOpen) return null

  const viewableTurn = Math.min(selectedTurn, state.turn)
  const outlets: NewspaperOutlet[] = ['official', 'jiangnan', 'eunuch_intel']
  const pressForTurn = outlets
    .map((outlet) => {
      const candidates = pack.newspapers
        .filter(
          (a) =>
            a.turn === viewableTurn &&
            a.outlet === outlet &&
            evaluateCondition(state, a.condition),
        )
        .sort((a, b) => b.priority - a.priority)
      return candidates[0]
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x))

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="御前典籍与人物档案库">
      <div className="resolution-modal paper-surface" style={{ width: 'min(920px, 95vw)' }}>
        <header className="newspaper-masthead" style={{ padding: '14px 22px' }}>
          <div>
            <h2 className="masthead-title" style={{ fontSize: 20 }}>
              <Archive size={18} style={{ verticalAlign: '-3px', marginRight: 7 }} />
              御前典籍档案库
            </h2>
            <div className="masthead-sub">
              朝臣列传（11 人） · 历期三方邸报合集 · 信息迷雾核查总览
            </div>
          </div>
          <button
            type="button"
            className="icon-btn"
            style={{ color: 'var(--ink-primary)', borderColor: 'var(--border-paper)' }}
            onClick={closeDossier}
            aria-label="关闭档案库"
          >
            <X size={16} />
          </button>
        </header>

        <div className="dossier-tabs">
          <button
            type="button"
            className={`dossier-tab-btn ${tab === 'cast' ? 'active' : ''}`}
            onClick={() => setTab('cast')}
          >
            <Users size={14} /> 朝臣列传 ({pack.characters.length})
          </button>
          <button
            type="button"
            className={`dossier-tab-btn ${tab === 'press' ? 'active' : ''}`}
            onClick={() => {
              setSelectedTurn(state.turn)
              setTab('press')
            }}
          >
            <Newspaper size={14} /> 历期邸报 (1~{state.turn}季)
          </button>
          <button
            type="button"
            className={`dossier-tab-btn ${tab === 'fog' ? 'active' : ''}`}
            onClick={() => setTab('fog')}
          >
            <Eye size={14} /> 信息迷雾进度 ({state.auditedKeys.length}/{FOG_DOSSIER_ITEMS.length})
          </button>
        </div>

        <div className="resolution-scroll">
          {tab === 'cast' && (
            <div className="cast-grid">
              {pack.characters.map((ch) => (
                <article key={ch.id} className="cast-card">
                  <img
                    src={PORTRAIT_MAP[ch.portraitKey]}
                    alt={ch.name}
                    className="cast-card-img"
                  />
                  <div className="cast-card-body">
                    <div className="cast-card-top">
                      <strong>{ch.name}</strong>
                      <span className="cast-faction-tag">
                        {ch.faction === 'civilian'
                          ? '民间 / 外部'
                          : FACTION_NAMES[ch.faction as FactionId].name}
                      </span>
                    </div>
                    <div className="cast-card-title">{ch.title}</div>
                    <p className="cast-card-bio">{ch.bio}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          {tab === 'press' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {Array.from({ length: state.turn }).map((_, idx) => {
                  const t = idx + 1
                  return (
                    <button
                      key={t}
                      type="button"
                      className={`timeline-chip ${viewableTurn === t ? 'active' : ''}`}
                      onClick={() => setSelectedTurn(t)}
                    >
                      第 {t} 季 · {pack.config.turnTitles[idx]}
                    </button>
                  )
                })}
              </div>

              <div className="archive-press-grid">
                {pressForTurn.map((article) => (
                  <article key={article.id} className="ledger-box">
                    <h4>
                      {article.outletName} · {article.stanceLabel}
                    </h4>
                    <div style={{ fontWeight: 800, fontSize: 15, color: 'var(--ink-primary)' }}>
                      {article.headline}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                      {article.subhead}
                    </div>
                    <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.7 }}>
                      {article.body}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {tab === 'fog' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {FOG_DOSSIER_ITEMS.map((item) => {
                const verified = state.auditedKeys.includes(item.key)
                const fogReport = state.fogReports[item.key]
                return (
                  <div
                    key={item.key}
                    className="ledger-box"
                    style={{
                      borderLeft: verified
                        ? '4px solid var(--jade)'
                        : '4px dashed var(--gold-dim)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14.5 }}>{item.title}</strong>
                      <span className={`effect-tag ${verified ? 'positive' : 'neutral'}`}>
                        {verified ? (
                          <>
                            <CheckCircle2 size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                            已核实真相
                          </>
                        ) : (
                          '迷雾笼罩'
                        )}
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                      {verified
                        ? '此项情报已揭穿纸面虚报，并在相关朝堂节点中解锁破局选项。'
                        : `纸面口径：${fogReport?.reportedDisplay ?? '语焉不详'} — 线索提示：${item.hint}`}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
