import { useEffect, useMemo, useState } from 'react'
import {
  Award,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  GitCompareArrows,
  Lock,
  RotateCcw,
  ScrollText,
  Share2,
  Users,
} from 'lucide-react'
import {
  CODEX_ENDING_GROUPS,
  evaluateEnding,
  recordUnlockedEnding,
  type UnlockedEndingRecord,
} from '../engine/endingScore'
import { renderEndingPosterDataUrl } from '../engine/sharePoster'
import { useGameStore } from '../engine/store'

export function EndingModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const resetGame = useGameStore((s) => s.resetGame)

  const [copied, setCopied] = useState(false)
  const [posterUrl, setPosterUrl] = useState<string | null>(null)
  const [showChronicle, setShowChronicle] = useState(false)
  const [showCodex, setShowCodex] = useState(false)
  const [unlockedMap, setUnlockedMap] = useState<Record<string, UnlockedEndingRecord>>({})

  const isEnding = Boolean(pack && state && state.phase === 'ending')
  const ending = useMemo(() => {
    if (!pack || !state) return null
    return pack.endings.find((e) => e.id === state.endingId) ?? pack.endings[0]
  }, [pack, state])

  const evaluation = useMemo(() => {
    if (!pack || !state || !ending) return null
    return evaluateEnding(state, pack, ending)
  }, [pack, state, ending])

  useEffect(() => {
    if (!isEnding || !evaluation || !ending) return
    const updated = recordUnlockedEnding(evaluation, ending.title)
    setUnlockedMap(updated)
    setPosterUrl(null)
    setCopied(false)
    setShowChronicle(false)
  }, [isEnding, evaluation, ending])

  if (!pack || !state || state.phase !== 'ending' || !ending || !evaluation) return null

  const unlockedCount = Object.keys(unlockedMap).length
  const totalGroups = CODEX_ENDING_GROUPS.length

  const dotX = 100 + (state.compass.pragmatic / 10) * 76
  const dotY = 100 - (state.compass.central / 10) * 76

  const handleCopyShare = async () => {
    try {
      await navigator.clipboard.writeText(evaluation.shareText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2600)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = evaluation.shareText
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2600)
    }
  }

  const handleGeneratePoster = async () => {
    const dataUrl = renderEndingPosterDataUrl(
      state,
      pack,
      ending,
      evaluation,
      unlockedCount,
      totalGroups,
    )
    setPosterUrl(dataUrl)
  }

  const handleDownloadPoster = () => {
    if (!posterUrl) return
    const a = document.createElement('a')
    a.href = posterUrl
    a.download = `大明崇祯本纪_${evaluation.grade}_${evaluation.totalScore}分.png`
    a.click()
  }

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `帝国拯救计划 · ${ending.title}（${evaluation.grade} 级 ${evaluation.totalScore} 分）`,
          text: evaluation.shareText,
          url: 'https://wangwei-ying.github.io/empire-rescue-plan/',
        })
        return
      } catch {
        // user canceled or unsupported — fallback to clipboard
      }
    }
    await handleCopyShare()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="终局本纪评分与分享战报">
      <div className="resolution-modal paper-surface ending-modal-shell">
        {/* 顶栏：终局标题 + 帝王总评玉玺 */}
        <header className="newspaper-masthead ending-masthead">
          <div className="ending-head-meta">
            <div className="ending-eyebrow">{ending.subtitle}</div>
            <h2 className="masthead-title ending-main-title">{ending.title}</h2>
            <div className="ending-posthumous">
              青史谥号：<strong>{evaluation.posthumousTitle}</strong> · {evaluation.gradeLabel}
            </div>
          </div>

          <div className="ending-score-seal" aria-label={`综合评分 ${evaluation.totalScore} 分，评级 ${evaluation.grade}`}>
            <span className="seal-grade">{evaluation.grade}</span>
            <span className="seal-points">{evaluation.totalScore} 分</span>
          </div>
        </header>

        <div className="resolution-scroll">
          {/* 史诗金句卷首 */}
          <div className="epic-quote-banner">{evaluation.epicQuote}</div>

          {/* 一键分享战报工具条 */}
          <div className="share-action-bar">
            <button
              id="btn-copy-share"
              type="button"
              className="primary-seal-btn share-btn"
              onClick={handleCopyShare}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? '已复制完整本纪战报！' : '复制完整本纪战报'}
            </button>

            <button
              id="btn-generate-poster"
              type="button"
              className="secondary-paper-btn share-btn"
              onClick={handleGeneratePoster}
            >
              <Download size={15} /> 生成长卷海报 (PNG)
            </button>

            <button
              id="btn-native-share"
              type="button"
              className="secondary-paper-btn share-btn"
              onClick={handleNativeShare}
            >
              <Share2 size={15} /> 转发给好友
            </button>
          </div>

          {/* 战报海报预览 */}
          {posterUrl && (
            <div className="poster-preview-box">
              <div className="poster-preview-head">
                <strong>本纪长卷海报已生成（手机长按图片保存，电脑点右侧下载）</strong>
                <button
                  id="btn-download-poster"
                  type="button"
                  className="primary-seal-btn"
                  style={{ padding: '5px 12px', fontSize: 12 }}
                  onClick={handleDownloadPoster}
                >
                  <Download size={13} /> 下载 PNG
                </button>
              </div>
              <img
                src={posterUrl}
                alt="大明崇祯甲申终局本纪长卷海报"
                className="poster-preview-img"
              />
            </div>
          )}

          {/* 第一幕：甲申本纪终章 */}
          <div className="speech-box ending-epilogue-box">
            <div className="ending-act-heading">
              <ScrollText size={14} /> 第一幕 · 甲申定鼎
            </div>
            <div>{ending.epilogue}</div>
          </div>

          {/* 第二幕：十二季逐季大事纪（第 1 季～第 N 季全记录） */}
          <div className="ledger-box">
            <h4>
              <CalendarClock size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              第二幕 · 逐季大事纪（第 1 季～第 {state.turn} 季你究竟干了什么）
            </h4>
            <div className="turn-timeline-list">
              {evaluation.turnSummaries.map((ts) => (
                <div key={ts.turn} className="turn-timeline-card">
                  <div className="turn-timeline-head">
                    <span className="turn-index-badge">第 {ts.turn} 季</span>
                    <strong>{ts.dateLabel}</strong>
                    <span className="turn-season-tag">{ts.seasonTitle}</span>
                  </div>
                  {ts.deeds.length > 0 ? (
                    <ul className="turn-deeds-ul">
                      {ts.deeds.map((d, idx) => (
                        <li key={idx} className={`turn-deed-li ${d.kind}`}>
                          <span className={`deed-kind-pill ${d.kind}`}>{d.tag}</span>
                          <span className="deed-body">
                            <strong>{d.title}：</strong>
                            {d.summary}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="turn-fallback-line">{ts.compactLine}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 第三幕：施政变革总览 & 改写正史对照（你改了什么） */}
          <div className="ledger-box">
            <h4>
              <GitCompareArrows size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              第三幕 · 施政变革与改写正史对照（你改了什么）
            </h4>

            {evaluation.enactedDecreeNames.length > 0 && (
              <div className="enacted-decrees-strip">
                <span className="strip-label">任内御颁大政：</span>
                {evaluation.enactedDecreeNames.map((name) => (
                  <span key={name} className="decree-chip">
                    《{name}》
                  </span>
                ))}
              </div>
            )}

            <div className="reign-chapters-list">
              {evaluation.reignChapters.map((ch) => (
                <div key={ch.domain} className="reign-chapter-card">
                  <div className="reign-chapter-head">
                    <span className="reign-domain-pill">{ch.domain}</span>
                    <strong>{ch.title}</strong>
                  </div>
                  <p>{ch.narrative}</p>
                </div>
              ))}
            </div>

            {evaluation.historyRewrites.length > 0 && (
              <div className="history-rewrites-list">
                {evaluation.historyRewrites.map((rw, idx) => {
                  const badgeText =
                    rw.outcome === 'rewritten'
                      ? '✦ 改写正史'
                      : rw.outcome === 'diverged'
                        ? '◈ 历史异变'
                        : '✕ 重蹈覆辙'
                  return (
                    <div key={idx} className={`rewrite-card ${rw.outcome}`}>
                      <div className="rewrite-card-head">
                        <strong>{rw.topic}</strong>
                        <span className={`rewrite-outcome-badge ${rw.outcome}`}>
                          {badgeText}
                        </span>
                      </div>
                      <div className="rewrite-compare-row">
                        <span className="rewrite-label orig">正史原轨</span>
                        <span>{rw.realHistory}</span>
                      </div>
                      <div className="rewrite-compare-row">
                        <span className="rewrite-label ours">本局改写</span>
                        <strong>{rw.yourChange}</strong>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* 第四幕：群臣与天下归宿 */}
          <div className="ledger-box">
            <h4>
              <Users size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              第四幕 · 群臣与天下归宿
            </h4>
            <div className="character-fates-list">
              {evaluation.characterFates.map((cf, idx) => (
                <div key={idx} className={`character-fate-card ${cf.tone}`}>
                  <div className="character-fate-head">
                    <strong>{cf.name}</strong>
                    <span>{cf.title}</span>
                  </div>
                  <p>{cf.fate}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 第五幕：后世三十年余响 + 太史公长赞 */}
          <div className="speech-box ending-epilogue-box">
            <div className="ending-act-heading">
              <Award size={14} /> 第五幕 · 后世三十年与《明史 · 思宗本纪》太史公赞
            </div>
            <div style={{ fontSize: 14, color: 'var(--ink-primary)' }}>{evaluation.decadeAftermath}</div>
            <div className="historian-verdict">{evaluation.historianVerdict}</div>
          </div>

          {/* 五维政绩评分明细（五维之和严格等于总分） */}
          <div className="ledger-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h4 style={{ border: 'none', paddingBottom: 0 }}>五维帝王政绩评分</h4>
              <span className="ending-total-pill">
                五维总计 {evaluation.totalScore} / 100（{evaluation.grade} 级）
              </span>
            </div>
            <div className="score-dims-list">
              {evaluation.dimensions.map((dim) => {
                const pct = Math.round((dim.score / dim.max) * 100)
                const barTone = pct >= 72 ? 'jade' : pct >= 45 ? 'gold' : 'danger'
                return (
                  <div key={dim.key} className="score-dim-row">
                    <div className="score-dim-top">
                      <span className="score-dim-name">
                        <strong>{dim.label}</strong>
                        <span className="score-dim-comment">{dim.comment}</span>
                      </span>
                      <strong className="score-dim-num">
                        {dim.score} / {dim.max}
                      </strong>
                    </div>
                    <div className="score-dim-track">
                      <div
                        className={`score-dim-fill ${barTone}`}
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="ledger-grid">
            {/* 政治光谱象限图 */}
            <div className="ledger-box" style={{ alignItems: 'center' }}>
              <h4 style={{ width: '100%' }}>帝王政治光谱：{evaluation.archetypeTitle}</h4>
              <svg width="248" height="206" viewBox="-24 -4 248 208" aria-label="帝王政治光谱坐标">
                <rect x="20" y="20" width="160" height="160" fill="#efe4cf" stroke="#8a6a35" strokeWidth="1" />
                <line x1="100" y1="20" x2="100" y2="180" stroke="#8a6a35" strokeDasharray="3 3" />
                <line x1="20" y1="100" x2="180" y2="100" stroke="#8a6a35" strokeDasharray="3 3" />
                <text x="100" y="12" textAnchor="middle" fontSize="11.5" fill="#58483a">铁血集权</text>
                <text x="100" y="196" textAnchor="middle" fontSize="11.5" fill="#58483a">妥协分权</text>
                <text x="12" y="104" textAnchor="end" fontSize="11.5" fill="#58483a">礼法</text>
                <text x="188" y="104" textAnchor="start" fontSize="11.5" fill="#58483a">务实</text>
                <circle cx={dotX} cy={dotY} r="7" fill="#a62b22" stroke="#fdf6e9" strokeWidth="2" />
              </svg>
              <p style={{ margin: 0, fontSize: 12.5, color: 'var(--ink-secondary)', textAlign: 'center', lineHeight: 1.55 }}>
                {evaluation.archetypeDesc}
              </p>
            </div>

            {/* 终局国势快照 */}
            <div className="ledger-box">
              <h4>终局国势总览</h4>
              <div className="ledger-row"><span>撑过季数</span><strong>第 {state.turn} / {state.maxTurns} 季</strong></div>
              <div className="ledger-row"><span>真实国库</span><strong>{state.resources.budget}</strong></div>
              <div className="ledger-row"><span>皇家权威 / 民心</span><strong>{state.resources.authority}/10 · {state.resources.stability}/10</strong></div>
              <div className="ledger-row"><span>军备战力 / 心神</span><strong>{state.resources.military}/10 · {state.resources.sanity}</strong></div>
              <div className="ledger-row"><span>官僚贪墨损耗率</span><strong>{state.corruption}%</strong></div>
              <div className="ledger-row"><span>辽东防线 / 中原防线</span><strong>{state.frontlines.liaodong}% / {state.frontlines.zhongyuan}%</strong></div>
              <div className="ledger-row"><span>已颁布《皇家诏书》</span><strong>{state.activeDecrees.length} 道</strong></div>
              <div className="ledger-row"><span>前事余波骤变</span><strong>{state.triggeredIds.length} 起</strong></div>
            </div>
          </div>

          {/* 结局收集图鉴 */}
          <div className="ledger-box">
            <button
              type="button"
              className="collapsible-section-btn"
              onClick={() => setShowCodex((v) => !v)}
            >
              <span>
                <Award size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                历史结局图鉴（已解锁 {unlockedCount} / {totalGroups}）
              </span>
              {showCodex ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showCodex && (
              <div className="codex-grid">
                {CODEX_ENDING_GROUPS.map((g) => {
                  const rec = unlockedMap[g.groupId]
                  const isCurrent = g.groupId === evaluation.groupId
                  return (
                    <div
                      key={g.groupId}
                      className={`codex-card ${rec ? 'unlocked' : 'locked'} ${isCurrent ? 'current' : ''}`}
                    >
                      <div className="codex-card-top">
                        <strong>
                          {rec ? g.title : (
                            <>
                              <Lock size={11} style={{ verticalAlign: '-1px', marginRight: 4 }} />
                              未启史册（{g.category}）
                            </>
                          )}
                        </strong>
                        {rec && (
                          <span className="codex-grade-chip">
                            {rec.bestGrade} · {rec.bestScore}分
                          </span>
                        )}
                      </div>
                      <div className="codex-card-desc">
                        {rec ? g.summary : '尝试不同的治国路线、派系取舍或战局抉择以开启此卷史册。'}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* 折叠《崇祯实录》全本编年 */}
          <div className="ledger-box">
            <button
              type="button"
              className="collapsible-section-btn"
              onClick={() => setShowChronicle((v) => !v)}
            >
              <span>
                <BookOpen size={14} style={{ verticalAlign: '-2px', marginRight: 5 }} />
                《崇祯实录》全本编年（共 {state.chronicle.length} 条）
              </span>
              {showChronicle ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>

            {showChronicle && (
              <div className="chronicle-list" style={{ marginTop: 8 }}>
                {state.chronicle.map((item, idx) => (
                  <div key={idx} className={`chronicle-item ${item.category}`}>
                    <div className="chronicle-meta">
                      第 {item.turn} 回合 · {item.dateLabel}
                    </div>
                    <div className="chronicle-title">{item.title}</div>
                    <div className="chronicle-summary">{item.summary}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <footer className="modal-footer-paper">
          <span className="desktop-only-hint" style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
            已记入结局图鉴（{unlockedCount}/{totalGroups}），点击上方「复制战报文案」或「生成本纪海报」即可分享！
          </span>
          <button
            id="btn-ending-restart"
            type="button"
            className="primary-seal-btn"
            onClick={resetGame}
          >
            <RotateCcw size={15} /> 再启乾坤（重开一局）
          </button>
        </footer>
      </div>
    </div>
  )
}
