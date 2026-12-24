import { ArrowRight, Newspaper } from 'lucide-react'
import { getTurnNewspapers } from '../engine/scenarioLoader'
import { useGameStore } from '../engine/store'

export function NewspaperModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const newspaperOpen = useGameStore((s) => s.newspaperOpen)
  const closeNewspaper = useGameStore((s) => s.closeNewspaper)

  if (!pack || !state || !newspaperOpen) return null
  if (state.phase === 'resolution' || state.phase === 'ending') return null

  const articles = getTurnNewspapers(state, pack)
  const turnDate = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`
  const turnTitle = pack.config.turnTitles[state.turn - 1] ?? ''

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="晨间京师邸报">
      <div className="newspaper-sheet paper-surface">
        <header className="newspaper-masthead">
          <div>
            <h2 className="masthead-title">
              <Newspaper size={22} style={{ verticalAlign: '-3px', marginRight: 8 }} />
              大明晨间邸报 · 三方口径合刊
            </h2>
            <div className="masthead-sub">
              {turnDate} · 第 {state.turn}/{state.maxTurns} 回合 · 《{turnTitle}》 — 官报粉饰、清议护短、东厂偏执，真假唯赖圣心自断
            </div>
          </div>
          <div className="imperial-seal" style={{ width: 42, height: 42, fontSize: 13 }}>
            御览
          </div>
        </header>

        <div className="newspaper-grid">
          {articles.map((article) => (
            <article
              key={article.id}
              className={`article-col ${article.outlet === 'eunuch_intel' ? 'eunuch' : ''}`}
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
          <span style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
            提示：先交叉比对三份报纸的矛盾之处，再决定沙盘上的优先行动顺序。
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
