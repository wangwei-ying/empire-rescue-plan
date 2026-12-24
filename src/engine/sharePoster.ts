import type { EndingEvaluation } from './endingScore'
import type { EndingRule, GameState, ScenarioPack } from './schema'

const NO_LINE_START = new Set(['，', '。', '；', '：', '！', '？', '、', '）', '》', '」', '”', '·'])

const SERIF = '"Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "STSong", Georgia, serif'
const SANS = '"Noto Sans CJK SC", "Noto Sans SC", "PingFang SC", system-ui, sans-serif'

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 20,
): string[] {
  const chars = Array.from(text)
  const lines: string[] = []
  let line = ''

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    if (ch === '\n') {
      lines.push(line)
      line = ''
      if (lines.length >= maxLines) return lines
      continue
    }
    const testLine = line + ch
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0 && !NO_LINE_START.has(ch)) {
      if (lines.length + 1 >= maxLines) {
        lines.push(line.slice(0, -1) + '…')
        return lines
      }
      lines.push(line)
      line = ch
    } else {
      line = testLine
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  startY: number,
  lineHeight: number,
): number {
  let y = startY
  for (const line of lines) {
    ctx.fillText(line, x, y)
    y += lineHeight
  }
  return y
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

export interface RenderedPoster {
  dataUrl: string
  width: number
  height: number
}

export function renderEndingPoster(
  state: GameState,
  pack: ScenarioPack,
  ending: EndingRule,
  evaluation: EndingEvaluation,
  unlockedCount: number,
  totalGroups: number,
): RenderedPoster {
  const W = 750
  const CARD_X = 44
  const CARD_W = W - 88 // 662
  const INNER_X = 68
  const INNER_W = W - 136 // 614
  const CARD_GAP = 18

  // Measurement context (pass 1)
  const measureCanvas = document.createElement('canvas')
  measureCanvas.width = W
  measureCanvas.height = 100
  const mctx = measureCanvas.getContext('2d')!

  // Pre-wrap Header Quote
  mctx.font = `600 18px ${SERIF}`
  const quoteLines = wrapLines(mctx, evaluation.epicQuote, W - 262, 2)

  // Card 1: Five Dimensions (fixed height)
  const headerH = 308
  const dimCardH = 310

  // Card 2: Turn-by-Turn Chronicle (ALL turns 1..state.turn)
  mctx.font = `500 14.5px ${SANS}`
  const turnLayouts = evaluation.turnSummaries.map((ts) => {
    const bodyLines = wrapLines(mctx, ts.compactLine, INNER_W - 22, 7)
    const blockH = 26 + bodyLines.length * 21 + 10
    return { ts, bodyLines, blockH }
  })
  const turnsCardH =
    58 + turnLayouts.reduce((sum, item) => sum + item.blockH, 0) + 12

  // Card 3: Enacted Decrees + History Rewrites (What You Changed)
  const hasDecrees = evaluation.enactedDecreeNames.length > 0
  let decreeLines: string[] = []
  let decreeStripH = 0
  if (hasDecrees) {
    mctx.font = `600 14px ${SANS}`
    const decreeText = `御颁大政（${evaluation.enactedDecreeNames.length} 道）：${evaluation.enactedDecreeNames.map((n) => `《${n}》`).join(' ')}`
    decreeLines = wrapLines(mctx, decreeText, INNER_W - 24, 3)
    decreeStripH = 18 + decreeLines.length * 20 + 12
  }

  const rewritesToShow = evaluation.historyRewrites.slice(0, 5)
  const rewriteLayouts = rewritesToShow.map((rw) => {
    mctx.font = `500 13.5px ${SANS}`
    const origLines = wrapLines(mctx, `正史：${rw.realHistory}`, INNER_W - 18, 2)
    mctx.font = `600 14.5px ${SANS}`
    const changeLines = wrapLines(mctx, `本局：${rw.yourChange}`, INNER_W - 18, 3)
    const blockH = 24 + origLines.length * 19 + changeLines.length * 21 + 12
    return { rw, origLines, changeLines, blockH }
  })
  const rewriteCardH =
    58 +
    decreeStripH +
    rewriteLayouts.reduce((sum, item) => sum + item.blockH, 0) +
    10

  // Card 4: Character Fates (Top 4)
  const fatesToShow = evaluation.characterFates.slice(0, 4)
  mctx.font = `500 14.5px ${SANS}`
  const fateLayouts = fatesToShow.map((cf) => {
    const lines = wrapLines(mctx, cf.fate, INNER_W - 16, 3)
    const blockH = 25 + lines.length * 21 + 12
    return { cf, lines, blockH }
  })
  const fateCardH =
    58 + fateLayouts.reduce((sum, item) => sum + item.blockH, 0) + 10

  // Card 5: Taishigong Verdict + 30-Year Aftermath (ZERO truncation!)
  mctx.font = `500 17px ${SERIF}`
  const verdictLines = wrapLines(mctx, evaluation.historianVerdict, INNER_W, 12)
  mctx.font = `500 15px ${SANS}`
  const aftermathLines = wrapLines(mctx, evaluation.decadeAftermath, INNER_W, 9)
  const verdictCardH =
    62 + verdictLines.length * 26 + 26 + aftermathLines.length * 23 + 22

  // Footer
  const footerH = 122

  const H =
    headerH +
    22 +
    dimCardH +
    CARD_GAP +
    turnsCardH +
    CARD_GAP +
    (rewritesToShow.length > 0 || hasDecrees ? rewriteCardH + CARD_GAP : 0) +
    fateCardH +
    CARD_GAP +
    verdictCardH +
    footerH

  // Pass 2: Draw on exact W x H Canvas
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. Parchment Background Gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#f6ecd7')
  bg.addColorStop(0.5, '#efe1c4')
  bg.addColorStop(1, '#e4d1aa')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Top dark lacquer header band
  const hdr = ctx.createLinearGradient(0, 0, W, headerH)
  hdr.addColorStop(0, '#1c1410')
  hdr.addColorStop(1, '#2f2018')
  ctx.fillStyle = hdr
  ctx.fillRect(0, 0, W, headerH)

  // Outer double imperial frame
  ctx.strokeStyle = '#9c783c'
  ctx.lineWidth = 3
  ctx.strokeRect(18, 18, W - 36, H - 36)
  ctx.strokeStyle = 'rgba(156, 120, 60, 0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(28, 28, W - 56, H - 56)

  // Header Eyebrow
  ctx.fillStyle = '#c89f57'
  ctx.font = `600 16px ${SANS}`
  ctx.fillText(`帝国拯救计划 · ${pack.config.title} · 甲申终局本纪长卷`, 52, 66)

  // Ending Title
  ctx.fillStyle = '#fdf6e9'
  ctx.font = `800 38px ${SERIF}`
  ctx.fillText(ending.title, 52, 122)

  // Posthumous Title & Archetype
  ctx.fillStyle = '#e6c584'
  ctx.font = `600 20px ${SERIF}`
  ctx.fillText(`青史谥号：${evaluation.posthumousTitle}`, 52, 162)

  ctx.fillStyle = '#cdbca4'
  ctx.font = `500 16px ${SANS}`
  ctx.fillText(
    `帝王风范：${evaluation.archetypeTitle}  ·  撑过第 ${evaluation.turnsSurvived}/${pack.config.maxTurns} 季`,
    52,
    194,
  )

  // Poetic Epic Quote
  ctx.fillStyle = '#f2dec0'
  ctx.font = `600 18px ${SERIF}`
  drawLines(ctx, quoteLines, 52, 238, 27)

  // Crimson Imperial Seal Stamp for Grade + Score
  const sealX = W - 184
  const sealY = 60
  const sealW = 132
  const sealH = 178
  drawRoundedRect(ctx, sealX, sealY, sealW, sealH, 12)
  ctx.fillStyle = '#a62b22'
  ctx.fill()
  ctx.strokeStyle = '#f3d8a3'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = '#fdf6e9'
  ctx.textAlign = 'center'
  ctx.font = `900 56px ${SERIF}`
  ctx.fillText(evaluation.grade, sealX + sealW / 2, sealY + 78)

  ctx.fillStyle = '#f6dfb0'
  ctx.font = `700 25px ${SANS}`
  ctx.fillText(`${evaluation.totalScore} 分`, sealX + sealW / 2, sealY + 122)

  ctx.fillStyle = 'rgba(253, 246, 233, 0.85)'
  ctx.font = `500 14px ${SANS}`
  ctx.fillText('五维总评', sealX + sealW / 2, sealY + 152)
  ctx.textAlign = 'left'

  let y = headerH + 22

  // Card 1: Five-Dimension Score Card
  drawRoundedRect(ctx, CARD_X, y, CARD_W, dimCardH, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.84)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 20px ${SERIF}`
  ctx.fillText('一 · 五维帝王政绩评分', INNER_X, y + 36)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#6f5b44'
  ctx.font = `600 14px ${SANS}`
  ctx.fillText(
    `太仓 ${state.resources.budget} · 贪墨 ${pack.config.initialState.corruption}%→${state.corruption}% · 辽东 ${state.frontlines.liaodong}% · 中原 ${state.frontlines.zhongyuan}%`,
    W - INNER_X,
    y + 35,
  )
  ctx.textAlign = 'left'

  let barY = y + 70
  for (const dim of evaluation.dimensions) {
    ctx.fillStyle = '#2c2118'
    ctx.font = `700 17.5px ${SANS}`
    ctx.fillText(dim.label, INNER_X, barY)

    ctx.fillStyle = '#6f5b44'
    ctx.font = `500 14px ${SANS}`
    ctx.fillText(dim.comment, INNER_X + 96, barY - 1)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#a62b22'
    ctx.font = `800 17.5px ${SANS}`
    ctx.fillText(`${dim.score}/${dim.max}`, W - INNER_X, barY)
    ctx.textAlign = 'left'

    const trackY = barY + 9
    const trackH = 10
    drawRoundedRect(ctx, INNER_X, trackY, INNER_W, trackH, 5)
    ctx.fillStyle = '#dfcfb0'
    ctx.fill()

    const fillW = Math.max(8, (dim.score / dim.max) * INNER_W)
    drawRoundedRect(ctx, INNER_X, trackY, fillW, trackH, 5)
    const pct = dim.score / dim.max
    ctx.fillStyle = pct >= 0.72 ? '#2f6156' : pct >= 0.45 ? '#b38338' : '#a62b22'
    ctx.fill()

    barY += 47
  }

  y += dimCardH + CARD_GAP

  // Card 2: Turn-by-Turn Chronicle (EVERY Turn 1..state.turn)
  drawRoundedRect(ctx, CARD_X, y, CARD_W, turnsCardH, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.84)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 20px ${SERIF}`
  ctx.fillText(`二 · 逐季大事纪（第 1～${state.turn} 季你干了什么）`, INNER_X, y + 36)

  let curY = y + 58
  for (const item of turnLayouts) {
    // Crimson vertical accent bar
    ctx.fillStyle = '#a62b22'
    ctx.fillRect(INNER_X, curY + 3, 4, item.blockH - 12)

    // Season badge pill
    drawRoundedRect(ctx, INNER_X + 12, curY, 56, 21, 10)
    ctx.fillStyle = '#a62b22'
    ctx.fill()
    ctx.fillStyle = '#fdf6e9'
    ctx.font = `700 12px ${SANS}`
    ctx.textAlign = 'center'
    ctx.fillText(`第 ${item.ts.turn} 季`, INNER_X + 40, curY + 15)
    ctx.textAlign = 'left'

    // Date & Season Title
    ctx.fillStyle = '#241a13'
    ctx.font = `800 15px ${SERIF}`
    ctx.fillText(`${item.ts.dateLabel} · ${item.ts.seasonTitle}`, INNER_X + 78, curY + 15)

    // Compact chronicle text
    ctx.fillStyle = '#3c2f23'
    ctx.font = `500 14.5px ${SANS}`
    drawLines(ctx, item.bodyLines, INNER_X + 14, curY + 38, 21)

    curY += item.blockH
  }

  y += turnsCardH + CARD_GAP

  // Card 3: Enacted Decrees + History Rewrites
  if (rewritesToShow.length > 0 || hasDecrees) {
    drawRoundedRect(ctx, CARD_X, y, CARD_W, rewriteCardH, 12)
    ctx.fillStyle = 'rgba(255, 250, 240, 0.84)'
    ctx.fill()
    ctx.strokeStyle = '#c8b288'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.fillStyle = '#8b261d'
    ctx.font = `800 20px ${SERIF}`
    ctx.fillText('三 · 施政变革与改写正史对照（你改了什么）', INNER_X, y + 36)

    curY = y + 56
    if (hasDecrees) {
      drawRoundedRect(ctx, INNER_X, curY, INNER_W, decreeStripH - 10, 8)
      ctx.fillStyle = 'rgba(47, 97, 86, 0.1)'
      ctx.fill()
      ctx.strokeStyle = 'rgba(47, 97, 86, 0.35)'
      ctx.lineWidth = 1
      ctx.stroke()

      ctx.fillStyle = '#204b41'
      ctx.font = `600 14px ${SANS}`
      drawLines(ctx, decreeLines, INNER_X + 12, curY + 21, 20)
      curY += decreeStripH
    }

    for (const item of rewriteLayouts) {
      const accent =
        item.rw.outcome === 'rewritten'
          ? '#2f6156'
          : item.rw.outcome === 'diverged'
            ? '#9c783c'
            : '#a62b22'
      const badgeLabel =
        item.rw.outcome === 'rewritten'
          ? '✦ 改写正史'
          : item.rw.outcome === 'diverged'
            ? '◈ 历史异变'
            : '✕ 重蹈覆辙'

      ctx.fillStyle = accent
      ctx.fillRect(INNER_X, curY + 2, 4, item.blockH - 12)

      ctx.fillStyle = '#241a13'
      ctx.font = `800 15.5px ${SERIF}`
      ctx.fillText(item.rw.topic, INNER_X + 14, curY + 16)

      ctx.textAlign = 'right'
      ctx.fillStyle = accent
      ctx.font = `700 13px ${SANS}`
      ctx.fillText(badgeLabel, W - INNER_X, curY + 15)
      ctx.textAlign = 'left'

      ctx.fillStyle = '#735f48'
      ctx.font = `500 13.5px ${SANS}`
      const afterOrigY = drawLines(ctx, item.origLines, INNER_X + 14, curY + 37, 19)

      ctx.fillStyle = '#241a13'
      ctx.font = `600 14.5px ${SANS}`
      drawLines(ctx, item.changeLines, INNER_X + 14, afterOrigY + 2, 21)

      curY += item.blockH
    }

    y += rewriteCardH + CARD_GAP
  }

  // Card 4: Character Fates
  drawRoundedRect(ctx, CARD_X, y, CARD_W, fateCardH, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.82)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 20px ${SERIF}`
  ctx.fillText('四 · 群臣与山河归宿', INNER_X, y + 36)

  curY = y + 58
  for (const item of fateLayouts) {
    const accent =
      item.cf.tone === 'positive' ? '#2f6156' : item.cf.tone === 'negative' ? '#a62b22' : '#9c783c'
    ctx.fillStyle = accent
    ctx.fillRect(INNER_X, curY + 2, 4, item.blockH - 12)

    ctx.fillStyle = '#241a13'
    ctx.font = `800 16px ${SERIF}`
    ctx.fillText(item.cf.name, INNER_X + 14, curY + 16)

    const nameW = ctx.measureText(item.cf.name).width
    ctx.fillStyle = '#7b6650'
    ctx.font = `500 13.5px ${SANS}`
    ctx.fillText(`· ${item.cf.title}`, INNER_X + 14 + nameW + 8, curY + 15)

    ctx.fillStyle = '#3c2f23'
    ctx.font = `500 14.5px ${SANS}`
    drawLines(ctx, item.lines, INNER_X + 14, curY + 38, 21)

    curY += item.blockH
  }

  y += fateCardH + CARD_GAP

  // Card 5: Taishigong Verdict & 30-Year Aftermath
  drawRoundedRect(ctx, CARD_X, y, CARD_W, verdictCardH, 12)
  ctx.fillStyle = 'rgba(166, 43, 34, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(166, 43, 34, 0.36)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 20px ${SERIF}`
  ctx.fillText('五 · 《明史 · 思宗本纪》太史公长赞与后世余响', INNER_X, y + 36)

  ctx.fillStyle = '#2a2018'
  ctx.font = `500 17px ${SERIF}`
  const afterVerdictY = drawLines(ctx, verdictLines, INNER_X, y + 68, 26)

  // Dashed divider
  const divY = afterVerdictY + 4
  ctx.strokeStyle = 'rgba(140, 108, 60, 0.38)'
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(INNER_X, divY)
  ctx.lineTo(W - INNER_X, divY)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = '#4e3c2b'
  ctx.font = `500 15px ${SANS}`
  drawLines(ctx, aftermathLines, INNER_X, divY + 26, 23)

  y += verdictCardH + 18

  // Footer
  ctx.strokeStyle = 'rgba(140, 108, 60, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(CARD_X, y)
  ctx.lineTo(W - CARD_X, y)
  ctx.stroke()

  ctx.fillStyle = '#4a3b2c'
  ctx.font = `700 17.5px ${SERIF}`
  ctx.fillText(`已解锁史册结局：${unlockedCount} / ${totalGroups}   ·   ${evaluation.gradeLabel}`, 52, y + 34)

  ctx.fillStyle = '#735f48'
  ctx.font = `500 14.5px ${SANS}`
  ctx.fillText('手机 / 电脑免安装直玩：https://wangwei-ying.github.io/empire-rescue-plan/', 52, y + 62)

  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: W,
    height: H,
  }
}

export function renderEndingPosterDataUrl(
  state: GameState,
  pack: ScenarioPack,
  ending: EndingRule,
  evaluation: EndingEvaluation,
  unlockedCount: number,
  totalGroups: number,
): string {
  return renderEndingPoster(state, pack, ending, evaluation, unlockedCount, totalGroups).dataUrl
}
