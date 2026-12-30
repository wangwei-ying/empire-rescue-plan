import { AlertTriangle, CheckCircle2, Eye, ScrollText, X } from 'lucide-react'
import { getMemorialsForTurn } from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'

const INTEL_LABELS: Record<string, string> = {
  intel_luoyang_gold: '洛阳福王窖银票根',
  clan_backroom_deal: '坤宁宫勋戚免丈密约',
  zhou_kui_watched: '周奎皇店暗账名单',
  intel_songjin_supply: '笔架山粮道军情',
  sun_imperial_oath: '诏狱君臣击掌密誓',
  doctrine_firearms: '辽东车营火器兵制',
  intel_t5_foreshadow: '通州漕船私票暗线',
  zhou_file_clean: '太仓真账（已核）',
  zhou_file_tainted: '东厂首辅密档（未核）',
  intel_henan_famine: '开封血字催税票',
  intel_henan_deep: '京城私粮栈暗账',
  intel_wu_verified: '盛京蜡丸（已复核）',
  intel_wu_unverified: '盛京蜡丸（口供）',
  intel_plague_truth: '城南疫源实录',
  intel_plague_deep: '京城药行囤药单',
  imperial_cannon_foundry: '西洋红夷铸炮局',
  intel_shanxi_verified: '晋北通敌实名册',
  intel_shanxi_plot: '晋北密档',
  raided_li_supply: '晋北焚毁闯军前锋粮囤',
  sun_ready: '秦兵整练成型',
  wu_tamed: '吴三桂受掣肘',
  prince_sent_south: '东宫密遣南下',
  songjin_victory: '松锦大捷',
  li_zicheng_crushed: '闯军主力覆灭',
  chuang_wiped_out: '豫陕残寇荡平',
  sun_shifted_north: '秦军精锐北调山海',
  shanhai_victory: '山海关重炮破清',
  liaoxi_grand_victory: '辽西决战大破八旗',
  ningwu_victory: '宁武关大捷',
  juyong_grand_victory: '居庸关大捷',
}

export function LeftColumn({ onClose }: { onClose?: () => void }) {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const openMemorial = useGameStore((s) => s.openMemorial)

  if (!pack || !state) return null

  const memorials = getMemorialsForTurn(state, pack)
  const resolvedCount = memorials.filter((m) =>
    state.resolvedMemorials.includes(m.id),
  ).length

  const activeIntel = Object.entries(INTEL_LABELS).filter(([flag]) =>
    state.flags.includes(flag),
  )

  return (
    <aside className="side-column" aria-label="御案奏折">
      <div className="drawer-header">
        <span className="drawer-title">
          <ScrollText size={14} /> 御案奏折 ({resolvedCount}/{memorials.length})
        </span>
        {onClose && (
          <button
            type="button"
            className="icon-btn drawer-close-btn"
            onClick={onClose}
            aria-label="收起奏折"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <div className="column-scroll">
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
                <div className="memorial-sender">{m.sender}</div>
              </button>
            )
          })}
        </div>

        {(state.debuffs.length > 0 || activeIntel.length > 0) && (
          <section className="section-card" style={{ marginTop: 4 }}>
            <h3 className="section-title">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Eye size={13} /> 掌中密档
              </span>
            </h3>
            <div className="intel-list">
              {state.debuffs.includes('paranoia') && (
                <div className="debuff-pill">
                  <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                  <span>圣心多疑（心神偏低）</span>
                </div>
              )}
              {state.debuffs.includes('exhausted') && (
                <div className="debuff-pill">
                  <AlertTriangle size={12} style={{ flexShrink: 0 }} />
                  <span>龙体透支（不可燃命）</span>
                </div>
              )}
              {activeIntel.map(([flag, label]) => (
                <div key={flag} className="intel-pill">
                  <Eye size={11} style={{ flexShrink: 0 }} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  )
}
