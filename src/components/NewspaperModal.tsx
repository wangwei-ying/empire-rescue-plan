import { useState } from 'react'
import { ArrowRight, Newspaper } from 'lucide-react'
import { getTurnNewspapers } from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'
import type { NewspaperOutlet } from '../engine/schema'

const OUTLET_SHORT: Record<NewspaperOutlet, string> = {
  official: '京师官报',
  jiangnan: '江南清议',
  eunuch_intel: '东厂内参',
}

export function NewspaperModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const newspaperOpen = useGameStore((s) => s.newspaperOpen)
  const closeNewspaper = useGameStore((s) => s.closeNewspaper)
  const [mobileOutlet, setMobileOutlet] = useState<NewspaperOutlet>('official')

  if (!pack || !state || !newspaperOpen) return null
  if (state.phase === 'resolution' || state.phase === 'ending') return null

  const articles = getTurnNewspapers(state, pack)
  const turnDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 季`
  const turnTitle = pack.config.turnTitles[state.turn - 1] ?? ''

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="晨间京师邸报">
      <div className="newspaper-sheet paper-surface">
        <header className="newspaper-masthead">
          <div>
            <h2 className="masthead-title">
              <Newspaper size={20} style={{ verticalAlign: '-3px', marginRight: 7 }} />
              大明晨间邸报
            </h2>
            <div className="masthead-sub">
              {turnDate} · 第 {state.turn}/{state.maxTurns} 季《{turnTitle}》 — 三方口径各异，真假圣心自断
            </div>
          </div>
          <div className="imperial-seal" style={{ width: 38, height: 38, fontSize: 12 }}>
            御览
          </div>
        </header>

        {/* Mobile-only 3-outlet switcher (hidden on desktop) */}
        <div className="mobile-outlet-tabs" role="tablist" aria-label="切换邸报立场">
          {articles.map((article) => (
            <button
              key={article.outlet}
              type="button"
              role="tab"
              aria-selected={mobileOutlet === article.outlet}
              className={`mobile-outlet-btn ${mobileOutlet === article.outlet ? 'active' : ''} ${article.outlet === 'eunuch_intel' ? 'eunuch' : ''}`}
              onClick={() => setMobileOutlet(article.outlet)}
            >
              {OUTLET_SHORT[article.outlet]}
              {article.priority >= 10 && <span className="dot-alert" />}
            </button>
          ))}
        </div>

        <div className="newspaper-grid">
          {articles.map((article) => (
            <article
              key={article.id}
              className={`article-col ${article.outlet === 'eunuch_intel' ? 'eunuch' : ''} ${mobileOutlet === article.outlet ? 'mobile-visible' : 'mobile-hidden'}`}
            >
              <div className="outlet-banner">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span className="outlet-name">{article.outletName}</span>
                  {article.priority >= 10 && (
                    <span className="reactive-news-pill">前事余波</span>
                  )}
                </div>
                <span className="outlet-stance">{article.stanceLabel}</span>
              </div>
              <h3 className="article-headline">{article.headline}</h3>
              <p className="article-subhead">{article.subhead}</p>
              <p className="article-body">{article.body}</p>
              {article.marginalNote && (
                <div className="marginal-note">{article.marginalNote}</div>
              )}
            </article>
          ))}
        </div>

        <footer className="modal-footer-paper">
          <span className="desktop-only-hint" style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            比对三报矛盾，优先查清迷雾再做朝堂决断。
          </span>
          <button
            id="btn-close-newspaper"
            type="button"
            className="primary-seal-btn"
            onClick={closeNewspaper}
          >
            合卷上朝 <ArrowRight size={15} />
          </button>
        </footer>
      </div>
    </div>
  )
}
