import { BookOpen, Compass, Eye, Flame, Play, RotateCcw, Shield } from 'lucide-react'
import { PORTRAIT_MAP } from '../assets/portraits'
import { useGameStore } from '../engine/store'

export function TitleScreen() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const hasSavedProgress = useGameStore((s) => s.hasSavedProgress)
  const enterGame = useGameStore((s) => s.enterGame)
  const startFreshCampaign = useGameStore((s) => s.startFreshCampaign)

  if (!pack || !state) return null

  const savedDate =
    pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

  return (
    <div className="title-screen">
      <div className="title-backdrop-glow" aria-hidden="true" />
      <div className="title-shell">
        <div className="title-hero">
          <div className="title-seal-row">
            <div className="imperial-seal title-seal">受命</div>
            <div>
              <div className="title-eyebrow">EMPIRE RESCUE PLAN · 政治生存策略叙事</div>
              <h1 className="title-main">帝国拯救计划</h1>
            </div>
          </div>

          <p className="title-quote">
            「辽东八旗压境，中原闯贼势大，京师鼠疫暗伏，太仓真假难辨。<br />
            自崇祯十五年冬至甲申三月——八季倒计时内，你能否劈开必死之局？」
          </p>

          <div className="title-cta-row">
            {hasSavedProgress && state.phase !== 'ending' ? (
              <>
                <button
                  id="btn-continue-campaign"
                  type="button"
                  className="primary-seal-btn title-primary-btn"
                  onClick={enterGame}
                >
                  <Play size={16} /> 继续御政（第 {state.turn}/{state.maxTurns} 回合 · {savedDate}）
                </button>
                <button
                  id="btn-new-campaign"
                  type="button"
                  className="icon-btn title-secondary-btn"
                  onClick={startFreshCampaign}
                >
                  <RotateCcw size={15} /> 重开新局
                </button>
              </>
            ) : (
              <button
                id="btn-start-campaign"
                type="button"
                className="primary-seal-btn title-primary-btn"
                onClick={startFreshCampaign}
              >
                <Play size={16} /> 登极临朝 · 开启大明崇祯 8 回合完整战役
              </button>
            )}
          </div>

          <div className="title-pillars">
            <div className="pillar-card">
              <Eye size={16} color="#c39a54" />
              <div>
                <strong>信息迷雾 · 交叉比对</strong>
                <p>官报粉饰、清议护短、东厂偏执。核实真账与密档方能解锁朝堂破局杀招。</p>
              </div>
            </div>
            <div className="pillar-card">
              <Flame size={16} color="#c4372c" />
              <div>
                <strong>必议不耗精力 · 燃命自愿微操</strong>
                <p>必议国事与奏折随时可决；额外精力用于选做密查，想多线兼顾时才自愿燃命。</p>
              </div>
            </div>
            <div className="pillar-card">
              <Compass size={16} color="#5ba492" />
              <div>
                <strong>暗雷延迟引爆 · 六大历史结局</strong>
                <p>每个决策写入暗雷库在 1~2 回合后反噬，最终定格中兴、南渡、傀儡或煤山。</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynasty Scenario Showcase & Cast Strip */}
        <aside className="title-showcase">
          <div className="scenario-card active">
            <div className="scenario-card-top">
              <span className="scenario-badge live">完整版 · 8 回合</span>
              <span className="scenario-meta">32 场朝堂交锋 · 16 道诏书 · 6 大结局</span>
            </div>
            <h2>首期剧本：大明 · 崇祯（1642–1644）</h2>
            <p>
              从太仓迷雾、潼关血战、京师大疫一路鏖战至宁武关与北京九门决战，亲手书写大明最后八季春秋。
            </p>
            <div className="cast-strip" aria-label="核心登场历史人物">
              {[
                { key: 'zhou_yanru', name: '周延儒' },
                { key: 'wang_chengen', name: '王承恩' },
                { key: 'sun_chuanting', name: '孙传庭' },
                { key: 'wu_sangui', name: '吴三桂' },
                { key: 'zhou_yuji', name: '周遇吉' },
                { key: 'li_zicheng', name: '李自成' },
              ].map((c) => (
                <div key={c.key} className="cast-mini">
                  <img src={PORTRAIT_MAP[c.key]} alt={c.name} />
                  <span>{c.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="future-scenarios">
            <div className="scenario-card locked">
              <div className="scenario-card-top">
                <span className="scenario-badge soon">
                  <BookOpen size={11} /> 扩展剧本预告
                </span>
              </div>
              <h3>大清 · 光绪（1898 戊戌百日）</h3>
              <p>复用同套数据驱动引擎，在帝党、后党与列强夹缝中推行百日维新。</p>
            </div>
            <div className="scenario-card locked">
              <div className="scenario-card-top">
                <span className="scenario-badge soon">
                  <Shield size={11} /> 扩展剧本预告
                </span>
              </div>
              <h3>拜占庭 · 君士坦丁十一世（1453）</h3>
              <p>孤城君士坦丁堡最后八周：东西教会合流、威尼斯雇佣兵与奥斯曼巨炮。</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
