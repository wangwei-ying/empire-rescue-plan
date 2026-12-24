import { useState } from 'react'
import { Archive, CheckCircle2, Eye, Newspaper, Users, X } from 'lucide-react'
import { PORTRAIT_MAP } from '../assets/portraits'
import { FACTION_NAMES } from '../engine/fogOfWar'
import { evaluateCondition } from '../engine/condition'
import { useGameStore } from '../engine/store'
import type { FactionId, NewspaperOutlet } from '../engine/schema'

const DISCOVERABLE_DOSSIER_ITEMS: Array<{
  key: string
  type: 'audit' | 'flag'
  title: string
  detail: string
}> = [
  {
    key: 'budget',
    type: 'audit',
    title: '太仓银库实存底簿',
    detail: '已核查户部真实出纳账册，不再受纸面亏空口径蒙蔽。',
  },
  {
    key: 'zhou_file_clean',
    type: 'flag',
    title: '苏州银号密档（已剔除伪页）',
    detail: '剔除了东厂夹带的攀咬伪证，仅留首辅别院与苏州票号往来实据。',
  },
  {
    key: 'zhou_file_tainted',
    type: 'flag',
    title: '东厂急呈密档（未经复核）',
    detail: '王承恩呈上的首辅罪证来得太快，其中数页墨迹犹新，难辨是否夹带厂卫私货。',
  },
  {
    key: 'henan_famine',
    type: 'audit',
    title: '开封府血字催税票',
    detail: '外城流民手中亲见的血字票据，戳穿了地方官「灾情已缓」的虚报。',
  },
  {
    key: 'intel_henan_deep',
    type: 'flag',
    title: '京城私粮栈账目暗线',
    detail: '暗尾税吏查获的转运账单，直指部分河南赈粮正被暗中倒卖入京城贵戚仓廪。',
  },
  {
    key: 'intel_wu_verified',
    type: 'flag',
    title: '盛京蜡丸密信（驿使复核）',
    detail: '经边关暗桩核实，确系皇太极旧部暗中遣使试探宁远，信中所涉辽西亲眷皆合实情。',
  },
  {
    key: 'intel_wu_unverified',
    type: 'flag',
    title: '盛京蜡丸抄本（刑讯口供）',
    detail: '东厂刑讯辽东行商所得密信抄本，真伪尚存一分「反间计」之疑。',
  },
  {
    key: 'capital_plague',
    type: 'audit',
    title: '外城义庄与漕粮货栈疫源录',
    detail: '亲查证实城南「疙瘩瘟」随运粮货栈鼠患蔓延，绝非顺天府所称偶发风寒。',
  },
  {
    key: 'intel_plague_deep',
    type: 'flag',
    title: '顺天府瞒疫与药行囤积单',
    detail: '查明京城几家大药行正借官府封口囤积药材抬价，背后隐见阁部胥吏身影。',
  },
  {
    key: 'imperial_cannon_foundry',
    type: 'flag',
    title: '京师西洋红夷铸炮局',
    detail: '西洋铸炮师已入局试铸新式佛郎机与红夷重炮，火器成军尚需时日。',
  },
  {
    key: 'shanxi_loyalty',
    type: 'audit',
    title: '晋北边镇往来密录',
    detail: '查获大同、宣府部分守备与流寇细作私通书信，真伪名单交错难辨。',
  },
  {
    key: 'intel_shanxi_verified',
    type: 'flag',
    title: '三关内应核实名册',
    detail: '经锦衣卫暗桩两路交叉核验，已区分确凿内应与被诬陷的边将。',
  },
  {
    key: 'prince_sent_south',
    type: 'flag',
    title: '东宫南下密诏',
    detail: '已秘密遣护卫护送太子南下金陵，留存大明宗庙后手。',
  },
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

  const discoveredItems = DISCOVERABLE_DOSSIER_ITEMS.filter((item) =>
    item.type === 'audit'
      ? state.auditedKeys.includes(item.key)
      : state.flags.includes(item.key),
  )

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
              朝臣列传（11 人） · 历期三方邸报合集 · 御案亲历密档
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
            <Eye size={14} /> 御前密档 ({discoveredItems.length})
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
              {discoveredItems.length === 0 ? (
                <div className="ledger-box">
                  <div style={{ fontSize: 13.5, color: 'var(--ink-secondary)', lineHeight: 1.7 }}>
                    御案密档尚空。朝臣奏对、三方邸报与私下查访中的矛盾之处，须由圣心自行比对辨析；唯有经手查获或核实的密件，方会录于此卷。
                  </div>
                </div>
              ) : (
                discoveredItems.map((item) => (
                  <div
                    key={item.key}
                    className="ledger-box"
                    style={{ borderLeft: '4px solid var(--jade)' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14.5 }}>{item.title}</strong>
                      <span className="effect-tag positive">
                        <CheckCircle2 size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                        在案密件
                      </span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)', lineHeight: 1.6 }}>
                      {item.detail}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
