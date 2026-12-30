import { evaluateCondition } from './condition'
import { applyEffects, clamp } from './effects'
import {
  RESOURCE_BOUNDS,
  type GameState,
  type ScenarioPack,
  type TriggeredEventLog,
  type TurnResolutionReport,
} from './schema'

export function calculateCorruptionLoss(
  grossIncome: number,
  corruptionRate: number,
): number {
  if (grossIncome <= 0 || corruptionRate <= 0) return 0
  const raw = Math.floor((grossIncome * corruptionRate) / 100)
  if (grossIncome >= 2 && corruptionRate >= 30 && raw === 0) {
    return 1
  }
  return Math.min(grossIncome, raw)
}

export function resolveEnding(
  state: GameState,
  pack: ScenarioPack,
  isFinalTurn: boolean,
): string | undefined {
  const redLines = pack.endings
    .filter((e) => e.triggerOnRedLine)
    .sort((a, b) => a.priority - b.priority)

  for (const ending of redLines) {
    if (evaluateCondition(state, ending.condition)) {
      return ending.id
    }
  }

  if (!isFinalTurn) return undefined

  const normalEndings = pack.endings
    .filter((e) => !e.triggerOnRedLine)
    .sort((a, b) => a.priority - b.priority)

  for (const ending of normalEndings) {
    if (evaluateCondition(state, ending.condition)) {
      return ending.id
    }
  }

  return normalEndings[normalEndings.length - 1]?.id
}

export function resolveTurn(
  state: GameState,
  pack: ScenarioPack,
): GameState {
  let working = { ...state }
  const dateLabel = pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

  // 1. Collect base tax + active decrees perTurnEffects
  let grossIncome = pack.config.baseTaxIncome
  // Escalating war upkeep across 12 seasons (T1-4: 2, T5-8: 3, T9-12: 4)
  const escalationUpkeep = working.turn >= 9 ? 2 : working.turn >= 5 ? 1 : 0
  const upkeepCost = pack.config.baseUpkeepCost + escalationUpkeep
  let decreeAuthority = 0
  let decreeStability = 0
  let decreeMilitary = 0
  let decreeLiaodong = 0
  let decreeZhongyuan = 0
  const decreeLineItems: Array<{ name: string; summary: string }> = []

  for (const decreeId of working.activeDecrees) {
    const decree = pack.decrees.find((d) => d.id === decreeId)
    if (!decree) continue
    const pt = decree.perTurnEffects
    const parts: string[] = []
    if (pt.budget) {
      grossIncome += pt.budget
      parts.push(`国库 ${pt.budget > 0 ? '+' : ''}${pt.budget}`)
    }
    if (pt.authority) {
      decreeAuthority += pt.authority
      parts.push(`权威 ${pt.authority > 0 ? '+' : ''}${pt.authority}`)
    }
    if (pt.stability) {
      decreeStability += pt.stability
      parts.push(`民心 ${pt.stability > 0 ? '+' : ''}${pt.stability}`)
    }
    if (pt.military) {
      decreeMilitary += pt.military
      parts.push(`军备 ${pt.military > 0 ? '+' : ''}${pt.military}`)
    }
    if (pt.liaodong) {
      decreeLiaodong += pt.liaodong
      parts.push(`辽东 ${pt.liaodong > 0 ? '+' : ''}${pt.liaodong}%`)
    }
    if (pt.zhongyuan) {
      decreeZhongyuan += pt.zhongyuan
      parts.push(`中原 ${pt.zhongyuan > 0 ? '+' : ''}${pt.zhongyuan}%`)
    }
    if (parts.length > 0) {
      decreeLineItems.push({ name: decree.name, summary: parts.join('，') })
    }
  }

  const corruptionLoss = calculateCorruptionLoss(grossIncome, working.corruption)
  const netBudgetDelta = grossIncome - corruptionLoss - upkeepCost

  // 2. Frontline natural evolution (dynamically reflects major strategic victories!)
  const hasSongjinWin = working.flags.includes('songjin_victory')
  const hasShanhaiWin =
    working.flags.includes('shanhai_victory') || working.flags.includes('liaoxi_grand_victory')
  const hasChuangCrushed = working.flags.includes('li_zicheng_crushed')
  const hasTongguanWin = working.flags.includes('tongguan_victory')
  const hasLuoyangSaved = working.flags.includes('luoyang_saved')

  // When Chuang is crushed, Dorgon escalates pressure on Liaodong as the primary threat!
  const baseLiaodongDecay =
    working.turn >= 11
      ? hasChuangCrushed
        ? -13
        : -11
      : working.turn >= 9
        ? -9
        : working.turn >= 5
          ? -7
          : -5
  let liaodongDelta = baseLiaodongDecay + decreeLiaodong
  const liaodongReasons = [
    hasChuangCrushed && working.turn >= 11
      ? `多尔衮孤注一掷压关 ${baseLiaodongDecay}%`
      : `清军压境 ${baseLiaodongDecay}%`,
  ]
  if (hasSongjinWin) {
    liaodongDelta += 4
    liaodongReasons.push('松锦大捷威慑 +4%')
  }
  if (hasShanhaiWin) {
    liaodongDelta += 4
    liaodongReasons.push('山海重创八旗 +4%')
  }
  if (working.resources.military >= 6) {
    liaodongDelta += 4
    liaodongReasons.push('军备充足 +4%')
  }
  if (working.factions.military < 30) {
    liaodongDelta -= 6
    liaodongReasons.push('边将离心 -6%')
  }
  if (decreeLiaodong !== 0) {
    liaodongReasons.push(`诏书加成 ${decreeLiaodong > 0 ? '+' : ''}${decreeLiaodong}%`)
  }

  const baseZhongyuanDecay = hasChuangCrushed
    ? -2
    : working.turn >= 11
      ? -12
      : working.turn >= 9
        ? -10
        : working.turn >= 5
          ? -8
          : -6
  let zhongyuanDelta = baseZhongyuanDecay + decreeZhongyuan
  const zhongyuanReasons = [
    hasChuangCrushed ? `豫陕残寇清剿 ${baseZhongyuanDecay}%` : `流寇蔓延 ${baseZhongyuanDecay}%`,
  ]
  if (!hasChuangCrushed && hasTongguanWin) {
    zhongyuanDelta += 4
    zhongyuanReasons.push('潼关大捷遏贼 +4%')
  } else if (!hasChuangCrushed && hasLuoyangSaved && working.turn <= 6) {
    zhongyuanDelta += 2
    zhongyuanReasons.push('洛阳未失 +2%')
  }
  if (working.resources.stability < 2) {
    zhongyuanDelta -= 10
    zhongyuanReasons.push('民心崩坏投贼 -10%')
  } else if (working.resources.stability >= 5) {
    zhongyuanDelta += 4
    zhongyuanReasons.push('民心尚稳 +4%')
  }
  if (decreeZhongyuan !== 0) {
    zhongyuanReasons.push(`诏书加成 ${decreeZhongyuan > 0 ? '+' : ''}${decreeZhongyuan}%`)
  }

  working = applyEffects(working, {
    budget: netBudgetDelta,
    authority: decreeAuthority || undefined,
    stability: decreeStability || undefined,
    military: decreeMilitary || undefined,
    frontlines: {
      liaodong: liaodongDelta,
      zhongyuan: zhongyuanDelta,
    },
  })

  // 3. Delayed triggers due this turn (or next-turn opening detonations scheduled for turn + 1)
  const nextTurnNumber = working.turn + 1
  const triggeredEvents: TriggeredEventLog[] = []
  const remainingScheduled = []

  for (const item of working.scheduledTriggers) {
    if (
      item.triggerTurn <= nextTurnNumber &&
      !working.triggeredIds.includes(item.triggerId)
    ) {
      const triggerDef = pack.triggers.find((t) => t.id === item.triggerId)
      if (triggerDef && evaluateCondition(working, triggerDef.condition)) {
        working = applyEffects(working, triggerDef.effects)
        working = {
          ...working,
          triggeredIds: [...working.triggeredIds, triggerDef.id],
          chronicle: [
            ...working.chronicle,
            {
              turn: working.turn,
              dateLabel,
              category: 'trigger',
              title: `【前事余波】${triggerDef.title}`,
              summary: triggerDef.narrative,
            },
          ],
        }
        triggeredEvents.push({
          id: triggerDef.id,
          title: triggerDef.title,
          category: triggerDef.category,
          narrative: triggerDef.narrative,
          effects: triggerDef.effects,
        })
      }
    } else if (!working.triggeredIds.includes(item.triggerId)) {
      remainingScheduled.push(item)
    }
  }

  working = {
    ...working,
    scheduledTriggers: remainingScheduled,
  }

  // Natural slight sanity recovery between turns if player didn't over-burn
  const sanityRecovery = working.burnCountThisTurn === 0 ? 5 : 0
  if (sanityRecovery > 0) {
    working = {
      ...working,
      resources: {
        ...working.resources,
        sanity: clamp(
          working.resources.sanity + sanityRecovery,
          RESOURCE_BOUNDS.sanity.min,
          RESOURCE_BOUNDS.sanity.max,
        ),
      },
    }
  }

  // 4. Ending / red-line check
  const isFinalTurn = working.turn >= working.maxTurns
  const endingId = resolveEnding(working, pack, isFinalTurn)

  const report: TurnResolutionReport = {
    resolvedTurn: working.turn,
    dateLabel,
    grossIncome,
    corruptionRate: working.corruption,
    corruptionLoss,
    upkeepCost,
    netBudgetDelta,
    decreeLineItems,
    frontlineChanges: {
      liaodongDelta,
      zhongyuanDelta,
      liaodongReason: liaodongReasons.join(' · '),
      zhongyuanReason: zhongyuanReasons.join(' · '),
    },
    triggeredEvents,
    endingTriggered: endingId,
  }

  working = {
    ...working,
    lastResolution: report,
    endingId,
    phase: 'resolution',
    chronicle: [
      ...working.chronicle,
      {
        turn: working.turn,
        dateLabel,
        category: 'resolution',
        title: `${dateLabel} · 回合结算`,
        summary: `国库净变动 ${netBudgetDelta >= 0 ? '+' : ''}${netBudgetDelta}（贪墨损耗 -${corruptionLoss}），辽东 ${working.frontlines.liaodong}%，中原 ${working.frontlines.zhongyuan}%。`,
      },
    ],
  }

  return working
}
