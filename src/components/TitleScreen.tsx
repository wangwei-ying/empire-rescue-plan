import { Play, RotateCcw } from 'lucide-react'
import mingMapImg from '../assets/ming_empire_map.jpg'
import { PORTRAIT_MAP } from '../assets/portraits'
import { useGameStore } from '../engine/store'

export function TitleScreen() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const hasSavedProgress = useGameStore((s) => s.hasSavedProgress)
  const enterGame = useGameStore((s) => s.enterGame)
  const startFreshCampaign = useGameStore((s) => s.startFreshCampaign)

  if (!pack || !state) return null

  const savedDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 季`

  return (
    <div
      className="title-screen suzerain-title"
      style={{ ['--title-map-bg' as string]: `url(${mingMapImg})` }}
    >
      <div className="title-shell">
        {/* Hero Column — Monumental, Minimal, Suzerain-style */}
        <section className="title-hero">
          <div className="title-seal-row">
            <div className="imperial-seal title-seal">受命</div>
            <div>
              <div className="title-eyebrow">EMPIRE RESCUE PLAN</div>
              <h1 className="title-main">帝国拯救计划</h1>
            </div>
          </div>

          <p className="title-quote">
            「崇祯十三年秋起——十二季风云，于迷雾与死局中挽救大明。」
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
                  <Play size={16} /> 继续御政（{savedDate} · {state.turn}/{state.maxTurns}季）
                </button>
                <button
                  id="btn-new-campaign"
                  type="button"
                  className="icon-btn title-secondary-btn"
                  onClick={startFreshCampaign}
                >
                  <RotateCcw size={15} /> 重开
                </button>
              </>
            ) : (
              <button
                id="btn-start-campaign"
                type="button"
                className="primary-seal-btn title-primary-btn"
                onClick={startFreshCampaign}
              >
                <Play size={16} /> 登极临朝 · 开启大明战役
              </button>
            )}
          </div>
        </section>

        {/* Scenario Showcase Card */}
        <aside className="title-showcase">
          <div className="scenario-card active">
            <div className="scenario-card-top">
              <span className="scenario-badge live">大明 · 崇祯（1640–1644）</span>
              <span className="scenario-meta">12 季春秋 · 12 重结局</span>
            </div>
            <p className="scenario-short-desc">
              洛阳危局 · 松锦决战 · 太仓迷雾 · 甲申终局
            </p>
            <div className="cast-strip" aria-label="核心历史人物">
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
        </aside>
      </div>
    </div>
  )
}
