import type { EndingEvaluation } from './endingScore'
import type { EndingRule, GameState, ScenarioPack } from './schema'

const NO_LINE_START = new Set(['，', '。', '；', '：', '！', '？', '、', '）', '》', '」'])

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 6,
): number {
  const chars = Array.from(text)
  let line = ''
  let currentY = y
  let linesDrawn = 0

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const testLine = line + ch
    if (ctx.measureText(testLine).width > maxWidth && line.length > 0 && !NO_LINE_START.has(ch)) {
      linesDrawn++
      if (linesDrawn >= maxLines) {
        ctx.fillText(line.slice(0, -1) + '…', x, currentY)
        return currentY + lineHeight
      }
      ctx.fillText(line, x, currentY)
      line = ch
      currentY += lineHeight
    } else {
      line = testLine
    }
  }
  if (line) {
    ctx.fillText(line, x, currentY)
    currentY += lineHeight
  }
  return currentY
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

export function renderEndingPosterDataUrl(
  state: GameState,
  pack: ScenarioPack,
  ending: EndingRule,
  evaluation: EndingEvaluation,
  unlockedCount: number,
  totalGroups: number,
): string {
  const W = 750
  const H = 1480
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
  const headerH = 314
  const hdr = ctx.createLinearGradient(0, 0, W, headerH)
  hdr.addColorStop(0, '#1c1410')
  hdr.addColorStop(1, '#2f2018')
  ctx.fillStyle = hdr
  ctx.fillRect(0, 0, W, headerH)

  // Outer double imperial frame
  ctx.strokeStyle = '#9c783c'
  ctx.lineWidth = 3
  ctx.strokeRect(20, 20, W - 40, H - 40)
  ctx.strokeStyle = 'rgba(156, 120, 60, 0.45)'
  ctx.lineWidth = 1.5
  ctx.strokeRect(30, 30, W - 60, H - 60)

  const serif = '"Noto Serif SC", "Songti SC", "STSong", Georgia, serif'
  const sans = '"Noto Sans SC", "PingFang SC", system-ui, sans-serif'

  // Header Eyebrow
  ctx.fillStyle = '#c89f57'
  ctx.font = `600 17px ${sans}`
  ctx.fillText(`帝国拯救计划 · ${pack.config.title} · 甲申终局本纪`, 54, 68)

  // Ending Title
  ctx.fillStyle = '#fdf6e9'
  ctx.font = `800 40px ${serif}`
  ctx.fillText(ending.title, 54, 126)

  // Posthumous Title & Archetype
  ctx.fillStyle = '#e6c584'
  ctx.font = `600 21px ${serif}`
  ctx.fillText(`青史谥号：${evaluation.posthumousTitle}`, 54, 168)

  ctx.fillStyle = '#cdbca4'
  ctx.font = `500 17px ${sans}`
  ctx.fillText(
    `帝王风范：${evaluation.archetypeTitle}  ·  撑过第 ${evaluation.turnsSurvived}/${pack.config.maxTurns} 季`,
    54,
    200,
  )

  // Poetic Epic Quote inside Header Banner
  ctx.fillStyle = '#f2dec0'
  ctx.font = `600 18.5px ${serif}`
  drawWrappedText(ctx, evaluation.epicQuote, 54, 246, W - 260, 27, 2)

  // Crimson Imperial Seal Stamp for Grade + Score
  const sealX = W - 186
  const sealY = 64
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
  ctx.font = `900 58px ${serif}`
  ctx.fillText(evaluation.grade, sealX + sealW / 2, sealY + 80)

  ctx.fillStyle = '#f6dfb0'
  ctx.font = `700 26px ${sans}`
  ctx.fillText(`${evaluation.totalScore} 分`, sealX + sealW / 2, sealY + 124)

  ctx.fillStyle = 'rgba(253, 246, 233, 0.85)'
  ctx.font = `500 14px ${sans}`
  ctx.fillText('五维总评', sealX + sealW / 2, sealY + 154)
  ctx.textAlign = 'left'

  // 2. Five-Dimension Score Card (Exact Sum === Total)
  let y = 338
  drawRoundedRect(ctx, 48, y, W - 96, 314, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.82)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 21px ${serif}`
  ctx.fillText('五维帝王政绩评分', 72, y + 38)

  ctx.textAlign = 'right'
  ctx.fillStyle = '#6f5b44'
  ctx.font = `600 15px ${sans}`
  ctx.fillText(
    `太仓 ${state.resources.budget} · 辽东 ${state.frontlines.liaodong}% · 中原 ${state.frontlines.zhongyuan}%`,
    W - 72,
    y + 37,
  )
  ctx.textAlign = 'left'

  let barY = y + 72
  for (const dim of evaluation.dimensions) {
    ctx.fillStyle = '#2c2118'
    ctx.font = `700 18.5px ${sans}`
    ctx.fillText(dim.label, 72, barY)

    ctx.fillStyle = '#6f5b44'
    ctx.font = `500 14.5px ${sans}`
    ctx.fillText(dim.comment, 170, barY - 1)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#a62b22'
    ctx.font = `800 18.5px ${sans}`
    ctx.fillText(`${dim.score}/${dim.max}`, W - 72, barY)
    ctx.textAlign = 'left'

    const trackX = 72
    const trackY = barY + 10
    const trackW = W - 144
    const trackH = 11
    drawRoundedRect(ctx, trackX, trackY, trackW, trackH, 6)
    ctx.fillStyle = '#dfcfb0'
    ctx.fill()

    const fillW = Math.max(8, (dim.score / dim.max) * trackW)
    drawRoundedRect(ctx, trackX, trackY, fillW, trackH, 6)
    const pct = dim.score / dim.max
    ctx.fillStyle = pct >= 0.72 ? '#2f6156' : pct >= 0.45 ? '#b38338' : '#a62b22'
    ctx.fill()

    barY += 48
  }

  // 3. 群臣与天下归宿 (Top 3 Dynamic Character Fates)
  y = 672
  drawRoundedRect(ctx, 48, y, W - 96, 304, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.78)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 21px ${serif}`
  ctx.fillText('群臣与山河归宿', 72, y + 38)

  let fateY = y + 72
  for (const cf of evaluation.characterFates.slice(0, 3)) {
    const accent =
      cf.tone === 'positive' ? '#2f6156' : cf.tone === 'negative' ? '#a62b22' : '#9c783c'
    ctx.fillStyle = accent
    ctx.fillRect(72, fateY - 15, 4, 52)

    ctx.fillStyle = '#241a13'
    ctx.font = `800 17px ${serif}`
    ctx.fillText(`${cf.name}`, 86, fateY)

    ctx.fillStyle = '#7b6650'
    ctx.font = `500 14px ${sans}`
    ctx.fillText(`· ${cf.title}`, 86 + ctx.measureText(cf.name).width + 10, fateY - 1)

    ctx.fillStyle = '#3c2f23'
    ctx.font = `500 15.5px ${sans}`
    drawWrappedText(ctx, cf.fate, 86, fateY + 24, W - 160, 22, 2)

    fateY += 76
  }

  // 4. 《明史 · 思宗本纪》太史公赞 + 后世十年余响
  y = 996
  drawRoundedRect(ctx, 48, y, W - 96, 368, 12)
  ctx.fillStyle = 'rgba(166, 43, 34, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(166, 43, 34, 0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 21px ${serif}`
  ctx.fillText('《明史 · 思宗本纪》终卷赞评', 72, y + 38)

  ctx.fillStyle = '#2a2018'
  ctx.font = `500 18px ${serif}`
  const afterVerdictY = drawWrappedText(
    ctx,
    evaluation.historianVerdict,
    72,
    y + 72,
    W - 144,
    27,
    6,
  )

  // Dashed divider before Decade Aftermath
  const divY = Math.max(afterVerdictY + 8, y + 230)
  ctx.strokeStyle = 'rgba(140, 108, 60, 0.35)'
  ctx.setLineDash([5, 5])
  ctx.beginPath()
  ctx.moveTo(72, divY)
  ctx.lineTo(W - 72, divY)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = '#4e3c2b'
  ctx.font = `500 16px ${sans}`
  drawWrappedText(ctx, evaluation.decadeAftermath, 72, divY + 28, W - 144, 24, 4)

  // 5. Footer & Share Link
  ctx.strokeStyle = 'rgba(140, 108, 60, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(48, 1388)
  ctx.lineTo(W - 48, 1388)
  ctx.stroke()

  ctx.fillStyle = '#4a3b2c'
  ctx.font = `700 18px ${serif}`
  ctx.fillText(`已解锁史册结局：${unlockedCount} / ${totalGroups}   ·   ${evaluation.gradeLabel}`, 54, 1420)

  ctx.fillStyle = '#735f48'
  ctx.font = `500 15px ${sans}`
  ctx.fillText('手机 / 电脑免安装直玩：https://wangwei-ying.github.io/empire-rescue-plan/', 54, 1448)

  return canvas.toDataURL('image/png')
}
