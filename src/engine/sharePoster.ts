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
  maxLines = 5,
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
  const H = 1220
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  // 1. Parchment Background Gradient
  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, '#f5ebd6')
  bg.addColorStop(0.5, '#efe2c6')
  bg.addColorStop(1, '#e6d4b0')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Subtle top dark lacquer header band
  const headerH = 290
  const hdr = ctx.createLinearGradient(0, 0, W, headerH)
  hdr.addColorStop(0, '#1e1612')
  hdr.addColorStop(1, '#2f2119')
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
  ctx.font = `600 18px ${sans}`
  ctx.fillText(`帝国拯救计划 · ${pack.config.title} · 甲申终局战报`, 54, 74)

  // Ending Title
  ctx.fillStyle = '#fdf6e9'
  ctx.font = `800 40px ${serif}`
  ctx.fillText(ending.title, 54, 134)

  // Posthumous Title & Archetype
  ctx.fillStyle = '#e6c584'
  ctx.font = `600 22px ${serif}`
  ctx.fillText(`青史谥号：${evaluation.posthumousTitle}`, 54, 178)

  ctx.fillStyle = '#cdbca4'
  ctx.font = `500 18px ${sans}`
  ctx.fillText(
    `帝王风范：${evaluation.archetypeTitle}  ·  撑过第 ${evaluation.turnsSurvived}/${pack.config.maxTurns} 季`,
    54,
    214,
  )

  ctx.fillStyle = '#b9a68c'
  ctx.font = `500 17px ${sans}`
  ctx.fillText(`综合评语：${evaluation.gradeLabel}`, 54, 248)

  // Crimson Imperial Seal Stamp for Grade + Score
  const sealX = W - 186
  const sealY = 66
  const sealW = 132
  const sealH = 166
  drawRoundedRect(ctx, sealX, sealY, sealW, sealH, 12)
  ctx.fillStyle = '#a62b22'
  ctx.fill()
  ctx.strokeStyle = '#f3d8a3'
  ctx.lineWidth = 3
  ctx.stroke()

  ctx.fillStyle = '#fdf6e9'
  ctx.textAlign = 'center'
  ctx.font = `900 58px ${serif}`
  ctx.fillText(evaluation.grade, sealX + sealW / 2, sealY + 78)

  ctx.fillStyle = '#f6dfb0'
  ctx.font = `700 26px ${sans}`
  ctx.fillText(`${evaluation.totalScore} 分`, sealX + sealW / 2, sealY + 122)

  ctx.fillStyle = 'rgba(253, 246, 233, 0.8)'
  ctx.font = `500 14px ${sans}`
  ctx.fillText('御前总评', sealX + sealW / 2, sealY + 148)
  ctx.textAlign = 'left'

  // 2. Five-Dimension Score Card
  let y = 322
  drawRoundedRect(ctx, 48, y, W - 96, 314, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.78)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 22px ${serif}`
  ctx.fillText('五维帝王政绩评分', 72, y + 40)

  let barY = y + 74
  for (const dim of evaluation.dimensions) {
    ctx.fillStyle = '#2c2118'
    ctx.font = `700 19px ${sans}`
    ctx.fillText(dim.label, 72, barY)

    ctx.fillStyle = '#6f5b44'
    ctx.font = `500 15px ${sans}`
    ctx.fillText(dim.comment, 174, barY - 1)

    ctx.textAlign = 'right'
    ctx.fillStyle = '#a62b22'
    ctx.font = `800 19px ${sans}`
    ctx.fillText(`${dim.score}/${dim.max}`, W - 72, barY)
    ctx.textAlign = 'left'

    // Bar track
    const trackX = 72
    const trackY = barY + 10
    const trackW = W - 144
    const trackH = 12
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

  // 3. Key Turning Points & Final Snapshot
  y = 656
  drawRoundedRect(ctx, 48, y, W - 96, 176, 12)
  ctx.fillStyle = 'rgba(255, 250, 240, 0.72)'
  ctx.fill()
  ctx.strokeStyle = '#c8b288'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 21px ${serif}`
  ctx.fillText('本局关键史迹与终局国势', 72, y + 36)

  // Snapshot row
  ctx.fillStyle = '#3b2e22'
  ctx.font = `600 17px ${sans}`
  ctx.fillText(
    `太仓 ${state.resources.budget}   ·   权威 ${state.resources.authority}/10   ·   民心 ${state.resources.stability}/10   ·   辽东 ${state.frontlines.liaodong}%   ·   中原 ${state.frontlines.zhongyuan}%`,
    72,
    y + 72,
  )

  // Milestone pills (2 rows max)
  let px = 72
  let py = y + 96
  ctx.font = `600 15px ${sans}`
  for (const m of evaluation.milestones.slice(0, 6)) {
    const label = `${m.tone === 'positive' ? '✓ ' : m.tone === 'negative' ? '✕ ' : '• '}${m.label}`
    const tw = ctx.measureText(label).width + 22
    if (px + tw > W - 72) {
      px = 72
      py += 36
      if (py > y + 145) break
    }
    drawRoundedRect(ctx, px, py, tw, 28, 14)
    ctx.fillStyle =
      m.tone === 'positive'
        ? 'rgba(47, 97, 86, 0.14)'
        : m.tone === 'negative'
          ? 'rgba(166, 43, 34, 0.14)'
          : 'rgba(156, 120, 60, 0.16)'
    ctx.fill()
    ctx.fillStyle =
      m.tone === 'positive' ? '#255248' : m.tone === 'negative' ? '#92221a' : '#6c5024'
    ctx.fillText(label, px + 11, py + 19)
    px += tw + 10
  }

  // 4. Taishigong Verdict Box
  y = 852
  drawRoundedRect(ctx, 48, y, W - 96, 224, 12)
  ctx.fillStyle = 'rgba(166, 43, 34, 0.06)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(166, 43, 34, 0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.fillStyle = '#8b261d'
  ctx.font = `800 22px ${serif}`
  ctx.fillText('《崇祯实录》太史公总评', 72, y + 38)

  ctx.fillStyle = '#2a2018'
  ctx.font = `500 18.5px ${serif}`
  drawWrappedText(ctx, evaluation.historianVerdict, 72, y + 72, W - 144, 28, 5)

  // 5. Footer & Share Link
  ctx.strokeStyle = 'rgba(140, 108, 60, 0.35)'
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(48, 1110)
  ctx.lineTo(W - 48, 1110)
  ctx.stroke()

  ctx.fillStyle = '#4a3b2c'
  ctx.font = `700 19px ${serif}`
  ctx.fillText(`已解锁史册结局：${unlockedCount} / ${totalGroups}`, 54, 1146)

  ctx.fillStyle = '#735f48'
  ctx.font = `500 16px ${sans}`
  ctx.fillText('手机 / 电脑免安装直玩：https://wangwei-ying.github.io/empire-rescue-plan/', 54, 1178)

  return canvas.toDataURL('image/png')
}
