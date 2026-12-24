import { AlertOctagon, ArrowRight, Flame } from 'lucide-react'
import { formatVisibleEffectTags } from '../engine/effects'
import { useGameStore } from '../engine/store'

export function ResolutionModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const continueFromResolution = useGameStore((s) => s.continueFromResolution)

  if (!pack || !state || state.phase !== 'resolution' || !state.lastResolution) {
    return null
  }

  const r = state.lastResolution
  const nextDate = pack.config.turnDates[state.turn] ?? '下一回合'

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="回合结算奏报">
      <div className="resolution-modal paper-surface">
        <header className="newspaper-masthead">
          <div>
            <h2 className="masthead-title" style={{ fontSize: 21 }}>
              {r.dateLabel} · 季末结算与暗雷检定
            </h2>
            <div className="masthead-sub">
              户部结算实收、边镇战线演化及前期决策延迟后果清算
            </div>
          </div>
          <div className="imperial-seal" style={{ width: 40, height: 40, fontSize: 13 }}>
            结算
          </div>
        </header>

        <div className="resolution-scroll">
          <div className="ledger-grid">
            {/* 太仓收支明细 */}
            <div className="ledger-box">
              <h4>太仓季末账目（含官僚贪墨损耗）</h4>
              <div className="ledger-row">
                <span>基础税赋与诏书总收入</span>
                <strong>+{r.grossIncome}</strong>
              </div>
              {r.decreeLineItems.map((d, i) => (
                <div key={i} className="ledger-row" style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                  <span>· 《{d.name}》</span>
                  <span>{d.summary}</span>
                </div>
              ))}
              <div className="ledger-row" style={{ color: 'var(--cinnabar)' }}>
                <span>官僚贪墨损耗（{r.corruptionRate}%）</span>
                <strong>-{r.corruptionLoss}</strong>
              </div>
              <div className="ledger-row">
                <span>朝廷与九边常规维持</span>
                <strong>-{r.upkeepCost}</strong>
              </div>
              <div className="ledger-row total">
                <span>本季国库净变动</span>
                <span style={{ color: r.netBudgetDelta >= 0 ? 'var(--jade)' : 'var(--cinnabar)' }}>
                  {r.netBudgetDelta >= 0 ? `+${r.netBudgetDelta}` : r.netBudgetDelta}（现存 {state.resources.budget}）
                </span>
              </div>
            </div>

            {/* 战线演化 */}
            <div className="ledger-box">
              <h4>南北战线季末推移</h4>
              <div>
                <div className="ledger-row">
                  <span>辽东宁锦防线</span>
                  <strong style={{ color: r.frontlineChanges.liaodongDelta >= 0 ? 'var(--jade)' : 'var(--cinnabar)' }}>
                    {r.frontlineChanges.liaodongDelta >= 0
                      ? `+${r.frontlineChanges.liaodongDelta}%`
                      : `${r.frontlineChanges.liaodongDelta}%`}
                    （现 {state.frontlines.liaodong}%）
                  </strong>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                  {r.frontlineChanges.liaodongReason}
                </div>
              </div>

              <div style={{ marginTop: 8 }}>
                <div className="ledger-row">
                  <span>中原潼关防线</span>
                  <strong style={{ color: r.frontlineChanges.zhongyuanDelta >= 0 ? 'var(--jade)' : 'var(--cinnabar)' }}>
                    {r.frontlineChanges.zhongyuanDelta >= 0
                      ? `+${r.frontlineChanges.zhongyuanDelta}%`
                      : `${r.frontlineChanges.zhongyuanDelta}%`}
                    （现 {state.frontlines.zhongyuan}%）
                  </strong>
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)', marginTop: 2 }}>
                  {r.frontlineChanges.zhongyuanReason}
                </div>
              </div>
            </div>
          </div>

          {/* 延迟暗雷引爆 */}
          {r.triggeredEvents.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--cinnabar)', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={16} /> 暗雷引爆 · 蝴蝶效应清算（{r.triggeredEvents.length} 项）
              </div>
              {r.triggeredEvents.map((ev) => {
                const tags = formatVisibleEffectTags(ev.effects)
                return (
                  <div key={ev.id} className="trigger-alert-card">
                    <div className="trigger-alert-title">【{ev.title}】</div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--ink-primary)' }}>
                      {ev.narrative}
                    </div>
                    {tags.length > 0 && (
                      <div className="effect-tags-row">
                        {tags.map((t, i) => (
                          <span key={i} className={`effect-tag ${t.tone}`}>
                            {t.label}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="ledger-box" style={{ background: 'rgba(47, 97, 86, 0.08)' }}>
              <div style={{ fontSize: 13, color: 'var(--jade)', fontWeight: 600 }}>
                本季未触发延迟暗雷——但过往埋下的政治伏笔，仍可能在未来回合骤然爆发。
              </div>
            </div>
          )}

          {r.endingTriggered && (
            <div className="trigger-alert-card" style={{ borderWidth: 2 }}>
              <div className="trigger-alert-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertOctagon size={16} />
                {state.turn >= state.maxTurns
                  ? '八季甲申倒计时终结 · 进入大明国运总清算'
                  : '触及帝国崩盘红线 · 进入终局清算'}
              </div>
            </div>
          )}
        </div>

        <footer className="modal-footer-paper">
          <span style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            所有收支与事件均已载入《崇祯实录》。
          </span>
          <button
            id="btn-resolution-continue"
            type="button"
            className="primary-seal-btn"
            onClick={continueFromResolution}
          >
            {r.endingTriggered ? '查阅《崇祯实录》终局清算' : `进入 ${nextDate}`}{' '}
            <ArrowRight size={15} />
          </button>
        </footer>
      </div>
    </div>
  )
}
