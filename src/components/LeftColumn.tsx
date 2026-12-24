import { AlertTriangle, CheckCircle2, Eye, ScrollText, Swords } from 'lucide-react'
import { getMemorialsForTurn } from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'

const INTEL_LABELS: Record<string, string> = {
  intel_zhou_ready: '周延儒私账铁证（奉天殿破局）',
  intel_henan_famine: '河南灾情血票真证（潼关赈剿上策）',
  intel_wu_contact: '盛京劝降蜡丸抄本（反制吴三桂）',
  intel_plague_truth: '外城义庄鼠疫源头（精准防疫）',
  imperial_cannon_foundry: '京师西洋红夷炮局（宁武/九门杀器）',
  intel_shanxi_plot: '大同宣府内奸花名册（晋北清奸）',
  sun_ready: '孙传庭秦兵养精蓄锐',
  wu_tamed: '吴三桂已受蜡丸震慑',
  prince_sent_south: '东宫密遣南下南京监国',
  ningwu_victory: '宁武关大捷 · 周遇吉健在',
  juyong_grand_victory: '居庸关大破闯军主力',
}

export function LeftColumn() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const openMemorial = useGameStore((s) => s.openMemorial)

  if (!pack || !state) return null

  const memorials = getMemorialsForTurn(state, pack)
  const resolvedCount = memorials.filter((m) =>
    state.resolvedMemorials.includes(m.id),
  ).length

  const frontlineClass = (val: number) =>
    val <= 25 ? 'critical' : val <= 45 ? 'warn' : 'ok'

  const activeIntel = Object.entries(INTEL_LABELS).filter(([flag]) =>
    state.flags.includes(flag),
  )

  return (
    <aside className="side-column" aria-label="战局与奏折案台">
      <div className="column-scroll">
        {/* 战线与官僚损耗 */}
        <section className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Swords size={14} /> 边疆战线与贪墨
            </span>
          </h3>

          <div className="frontline-item">
            <div className="frontline-row">
              <span>辽东宁锦防线（御清）</span>
              <strong style={{ color: state.frontlines.liaodong <= 25 ? '#ff8e85' : 'var(--ink-light)' }}>
                {state.frontlines.liaodong}%
              </strong>
            </div>
            <div className="frontline-track">
              <div
                className={`frontline-fill ${frontlineClass(state.frontlines.liaodong)}`}
                style={{ width: `${state.frontlines.liaodong}%` }}
              />
            </div>
          </div>

          <div className="frontline-item">
            <div className="frontline-row">
              <span>中原潼关防线（剿闯）</span>
              <strong style={{ color: state.frontlines.zhongyuan <= 25 ? '#ff8e85' : 'var(--ink-light)' }}>
                {state.frontlines.zhongyuan}%
              </strong>
            </div>
            <div className="frontline-track">
              <div
                className={`frontline-fill ${frontlineClass(state.frontlines.zhongyuan)}`}
                style={{ width: `${state.frontlines.zhongyuan}%` }}
              />
            </div>
          </div>

          <div
            className="corruption-box"
            title="每回合国库正收入都将按此比例被官僚贪墨中饱私囊，可通过清查诏书与严惩贪官压低。"
          >
            <span style={{ color: 'var(--ink-light-muted)' }}>官僚贪墨损耗率</span>
            <strong style={{ color: state.corruption >= 30 ? '#f0b27a' : '#9be0ce' }}>
              {state.corruption}%
            </strong>
          </div>
        </section>

        {/* 御案奏折 */}
        <section className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <ScrollText size={14} /> 御案奏折
            </span>
            <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--ink-light-muted)' }}>
              {resolvedCount}/{memorials.length} 已批
            </span>
          </h3>

          <div className="memorial-list">
            {memorials.map((m) => {
              const isDone = state.resolvedMemorials.includes(m.id)
              return (
                <button
                  key={m.id}
                  id={`memorial-card-${m.id}`}
                  type="button"
                  className={`memorial-btn ${isDone ? 'resolved' : ''}`}
                  disabled={isDone}
                  onClick={() => openMemorial(m.id)}
                >
                  <div className="memorial-top">
                    <span className="memorial-title">{m.title}</span>
                    {isDone ? (
                      <span className="urgency-tag done">
                        <CheckCircle2 size={10} style={{ verticalAlign: 'middle' }} />{' '}
                        {state.resolvedMemorialStamps[m.id] ?? '已批'}
                      </span>
                    ) : (
                      <span className={`urgency-tag ${m.urgency}`}>
                        {m.urgency === 'urgent' ? '急件' : '常规'}
                      </span>
                    )}
                  </div>
                  <div className="memorial-sender">
                    呈递：{m.sender}（{m.senderTitle}）
                  </div>
                </button>
              )
            })}
          </div>
        </section>

        {/* 掌中情报与帝王状态 */}
        <section className="section-card">
          <h3 className="section-title">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Eye size={14} /> 御前密档与圣躬
            </span>
          </h3>

          <div className="intel-list">
            {state.debuffs.includes('paranoia') && (
              <div className="debuff-pill">
                <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                <span>【圣心多疑】连夜燃命致心神震荡，朝臣之言耳畔疑云重重。</span>
              </div>
            )}
            {state.debuffs.includes('exhausted') && (
              <div className="debuff-pill">
                <AlertTriangle size={13} style={{ flexShrink: 0 }} />
                <span>【油尽灯枯】龙体濒危，本季无法再行燃命微操。</span>
              </div>
            )}

            {activeIntel.length === 0 ? (
              <div style={{ fontSize: 12, color: 'var(--ink-light-muted)', lineHeight: 1.55 }}>
                暂未握有绝密情报。建议优先前往地图上的「密议 / 暗访」节点核实真相，解锁朝堂破局选项。
              </div>
            ) : (
              activeIntel.map(([flag, label]) => (
                <div key={flag} className="intel-pill">
                  <Eye size={12} style={{ flexShrink: 0 }} />
                  <span>{label}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </aside>
  )
}
