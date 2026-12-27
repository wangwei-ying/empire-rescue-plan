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
            「辽东八旗压境，中原流寇势大，太仓真假难辨，满朝党争不休。<br />
            自崇祯十三年秋起——十二季风云之内，你能否在迷雾中劈开死局？」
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
                  <Play size={16} /> 继续御政（第 {state.turn}/{state.maxTurns} 季 · {savedDate}）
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
                <Play size={16} /> 登极临朝 · 开启崇祯十二季战役
              </button>
            )}
          </div>

          <div className="title-pillars">
            <div className="pillar-card">
              <Eye size={16} color="#c39a54" />
              <div>
                <strong>信息迷雾 · 虚实难辨</strong>
                <p>官报粉饰、清议护短、东厂偏执。没有提示与正确答案，真假全凭圣心交叉印证。</p>
              </div>
            </div>
            <div className="pillar-card">
              <Flame size={16} color="#c4372c" />
              <div>
                <strong>朝堂博弈 · 燃命自决</strong>
                <p>必议国事与奏折随时可决；额外精力用于密查暗访，真要多线兼顾时方可自愿燃命。</p>
              </div>
            </div>
            <div className="pillar-card">
              <Compass size={16} color="#5ba492" />
              <div>
                <strong>前朝余波 · 六大终局</strong>
                <p>每一道朱批与密旨都会在数季后泛起暗涌，最终定格截然不同的大明春秋。</p>
              </div>
            </div>
          </div>
        </div>

        {/* Dynasty Scenario Showcase & Cast Strip */}
        <aside className="title-showcase">
          <div className="scenario-card active">
            <div className="scenario-card-top">
              <span className="scenario-badge live">完整版 · 12 季春秋</span>
              <span className="scenario-meta">44 场朝堂交锋 · 24 份奏折 · 16 道诏书</span>
            </div>
            <h2>首期剧本：大明 · 崇祯（1640–1644）</h2>
            <p>
              从崇祯十三年洛阳危局与松锦十三万大军决战开篇，历壬午入塞、太仓迷雾与潼关大疫，直抵甲申三月——亲手书写大明最后十二季命运。
            </p>
            <div className="cast-strip" aria-label="核心登场历史人物">
              {[
                { key: 'hong_chengchou', name: '洪承畴' },
                { key: 'zhou_yanru', name: '周延儒' },
                { key: 'wang_chengen', name: '王承恩' },
                { key: 'sun_chuanting', name: '孙传庭' },
                { key: 'wu_sangui', name: '吴三桂' },
                { key: 'zhou_yuji', name: '周遇吉' },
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
