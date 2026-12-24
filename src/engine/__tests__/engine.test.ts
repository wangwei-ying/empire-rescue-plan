import { describe, expect, it } from 'vitest'
import { evaluateCondition } from '../condition'
import { applyEffects, formatQualitativeImpacts } from '../effects'
import { getDisplayedBudget, getFactionAttitude } from '../fogOfWar'
import {
  createInitialGameState,
  getTurnNewspapers,
  resolveNodeEntryStepId,
} from '../scenarioLoader'
import { calculateCorruptionLoss, resolveTurn } from '../turnResolver'
import { mingChongzhenPack } from '../../scenarios/ming_chongzhen'
import type { GameState } from '../schema'

function findChoice(nodeId: string, choiceId: string) {
  const node = mingChongzhenPack.nodes.find((n) => n.id === nodeId)!
  for (const step of node.steps) {
    const choice = step.choices.find((c) => c.id === choiceId)
    if (choice) return choice
  }
  throw new Error(`Choice ${choiceId} not found in ${nodeId}`)
}

function applyMemorial(
  state: GameState,
  memorialId: string,
  disposition: 'approve' | 'reject' | 'table',
): GameState {
  const mem = mingChongzhenPack.memorials.find((m) => m.id === memorialId)!
  return {
    ...applyEffects(state, mem.options[disposition].effects),
    resolvedMemorials: [...state.resolvedMemorials, memorialId],
  }
}

function advanceTurn(state: GameState): GameState {
  const resolved = resolveTurn(state, mingChongzhenPack)
  if (resolved.endingId) return resolved
  return {
    ...resolved,
    turn: resolved.turn + 1,
    phase: 'newspaper',
    burnCountThisTurn: 0,
    resources: {
      ...resolved.resources,
      actionPoints: resolved.resources.maxActionPoints,
    },
  }
}

describe('Empire Rescue Plan Engine & 3-Turn Suzerain Playthroughs', () => {
  it('initializes Ming Chongzhen with fog-of-war budget, 1 extra AP, and 35% corruption', () => {
    const state = createInitialGameState(mingChongzhenPack)
    expect(state.turn).toBe(1)
    expect(state.resources.budget).toBe(1)
    expect(state.resources.actionPoints).toBe(1)
    expect(state.corruption).toBe(35)

    const fog = getDisplayedBudget(state)
    expect(fog.isAudited).toBe(false)
    expect(fog.displayValue).toBe('约 -2')

    // Qualitative impact must hide budget precision while unaudited
    const foggyImpact = formatQualitativeImpacts({ budget: 2 }, false)
    expect(foggyImpact[0].label).toContain('尚待核账')

    const audited = applyEffects(state, { auditKeys: ['budget'] })
    const revealed = getDisplayedBudget(audited)
    expect(revealed.isAudited).toBe(true)
    expect(revealed.displayValue).toBe('+1')
  })

  it('unlocks hidden Zhou Yanru court ambush & raid only after obtaining intel_zhou_ready', () => {
    const state = createInitialGameState(mingChongzhenPack)
    const raidChoice = findChoice('t1_court_zhou', 'c1_raid_zhou')
    const ambushChoice = findChoice('t1_court_zhou', 'c1_court_ambush')

    expect(evaluateCondition(state, raidChoice.condition)).toBe(false)
    expect(evaluateCondition(state, ambushChoice.condition)).toBe(false)

    const withIntel = applyEffects(state, { addFlags: ['intel_zhou_ready'] })
    expect(evaluateCondition(withIntel, raidChoice.condition)).toBe(true)
    expect(evaluateCondition(withIntel, ambushChoice.condition)).toBe(true)
  })

  it('calculates bureaucratic corruption loss accurately', () => {
    expect(calculateCorruptionLoss(2, 35)).toBe(1)
    expect(calculateCorruptionLoss(4, 35)).toBe(1)
    expect(calculateCorruptionLoss(4, 50)).toBe(2)
    expect(calculateCorruptionLoss(3, 0)).toBe(0)
  })

  it('never forces burning sanity: mandatory nodes cost 0 AP and optional nodes cost 1 AP', () => {
    const mandatoryNodes = mingChongzhenPack.nodes.filter((n) => n.mandatory)
    expect(mandatoryNodes.length).toBeGreaterThan(0)
    for (const node of mandatoryNodes) {
      expect(node.apCost).toBe(0)
    }
    const optionalNodes = mingChongzhenPack.nodes.filter((n) => !n.mandatory)
    for (const node of optionalNodes) {
      expect(node.apCost).toBe(1)
    }
  })

  it('Route A (Zero-Burn Reformer): completes all 3 turns smoothly and achieves Iron-Fist Revival', () => {
    let s = createInitialGameState(mingChongzhenPack)

    // Turn 1: Wang briefing (1 AP) -> Raid Zhou (0 AP) -> Full Pay Wu (0 AP) -> Memorials + Sea Trade decree
    s = applyEffects(s, findChoice('t1_wang_briefing', 'c1_restrain_eunuch').effects)
    s = applyEffects(s, findChoice('t1_court_zhou', 'c1_raid_zhou').effects)
    s = applyEffects(s, findChoice('t1_liaodong_council', 'c1_full_pay').effects)
    s = applyMemorial(s, 'm1_henan_relief', 'approve')
    s = applyMemorial(s, 'm1_eunuch_supervise', 'approve')
    // Enact Sea Trade Decree (auth 2)
    const seaTrade = mingChongzhenPack.decrees.find((d) => d.id === 'decree_sea_trade')!
    s = applyEffects(s, { authority: -seaTrade.cost.authority })
    s = applyEffects(s, seaTrade.immediateEffects)
    s = { ...s, activeDecrees: [...s.activeDecrees, seaTrade.id] }

    s = advanceTurn(s)
    expect(s.endingId).toBeUndefined()
    expect(s.turn).toBe(2)
    // Jiangnan strike must have detonated & Turn 2 newspaper + delegation must react to raided_zhou!
    expect(s.triggeredIds).toContain('trig_jiangnan_strike')
    const t2News = getTurnNewspapers(s, mingChongzhenPack)
    expect(t2News.find((a) => a.outlet === 'jiangnan')?.id).toBe('news_t2_jiangnan_strike')
    const jnNode = mingChongzhenPack.nodes.find((n) => n.id === 't2_jiangnan_delegation')!
    expect(resolveNodeEntryStepId(s, jnNode)).toBe('s1_after_raid')

    // Turn 2: East Depot secret (1 AP) -> Wait & fund Sun (0 AP) -> Salt deal (0 AP) -> Memorials
    s = applyEffects(s, findChoice('t2_eunuch_secret', 'c2_keep_wu_intel').effects)
    s = applyEffects(s, findChoice('t2_sun_campaign', 'c2_sun_wait_fund').effects)
    s = applyEffects(s, findChoice('t2_jiangnan_delegation', 'c2_jn_salt_deal').effects)
    s = applyMemorial(s, 'm2_sea_ban', 'approve')
    s = applyMemorial(s, 'm2_mint_coin', 'reject')

    s = advanceTurn(s)
    expect(s.endingId).toBeUndefined()
    expect(s.turn).toBe(3)
    const tgNode = mingChongzhenPack.nodes.find((n) => n.id === 't3_tongguan_crisis')!
    expect(resolveNodeEntryStepId(s, tgNode)).toBe('s1_sun_ready')

    // Turn 3: Wu blackmail (1 AP) -> Sun triumph (0 AP) -> Hold Beijing (0 AP) -> Memorials
    s = applyEffects(s, findChoice('t3_wu_ultimatum', 'c3_wu_blackmail').effects)
    s = applyEffects(s, findChoice('t3_tongguan_crisis', 'c3_sun_triumph').effects)
    s = applyEffects(s, findChoice('t3_court_reckoning', 'c3_hold_beijing').effects)
    s = applyMemorial(s, 'm3_purge_corrupt', 'approve')
    s = applyMemorial(s, 'm3_conscript_militia', 'reject')

    const finalState = resolveTurn(s, mingChongzhenPack)
    expect(finalState.endingId).toBe('ending_zhongxing')
    expect(finalState.burnCountThisTurn).toBe(0)
  })

  it('Route C (Short-sighted traps): detonates delayed triggers and routes Turn 3 Tongguan to s1_after_defeat', () => {
    let s = createInitialGameState(mingChongzhenPack)
    // Turn 1: Tax Henan + Scold Wu
    s = applyEffects(s, findChoice('t1_court_zhou', 'c1_tax_henan').effects)
    s = applyEffects(s, findChoice('t1_liaodong_council', 'c1_scold_wu').effects)
    s = applyMemorial(s, 'm1_henan_relief', 'approve')
    s = advanceTurn(s)
    expect(s.triggeredIds).toContain('trig_henan_rebels')

    // Turn 2: Rush Sun + Mint debased coin
    s = applyEffects(s, findChoice('t2_sun_campaign', 'c2_sun_rush').effects)
    s = applyEffects(s, findChoice('t2_jiangnan_delegation', 'c2_jn_appease').effects)
    s = applyMemorial(s, 'm2_mint_coin', 'approve')
    const afterT2 = resolveTurn(s, mingChongzhenPack)
    expect(afterT2.triggeredIds).toContain('trig_sun_defeat')
    expect(afterT2.triggeredIds).toContain('trig_coin_inflation')
    expect(afterT2.triggeredIds).toContain('trig_wu_defiance')

    const tgNode = mingChongzhenPack.nodes.find((n) => n.id === 't3_tongguan_crisis')!
    expect(resolveNodeEntryStepId(afterT2, tgNode)).toBe('s1_after_defeat')
    const wuNode = mingChongzhenPack.nodes.find((n) => n.id === 't3_wu_ultimatum')!
    expect(resolveNodeEntryStepId(afterT2, wuNode)).toBe('s1_defiant')
  })

  it('triggers immediate red-line collapse when budget drops to -5 or below', () => {
    let state = createInitialGameState(mingChongzhenPack)
    state = applyEffects(state, { budget: -7 })
    const resolved = resolveTurn(state, mingChongzhenPack)
    expect(resolved.endingId).toBe('ending_mutiny')
  })

  it('maps faction scores into 5 fuzzy Chinese tiers without exposing raw integers', () => {
    expect(getFactionAttitude(10).label).toBe('怨望谋逆')
    expect(getFactionAttitude(30).label).toBe('离心离德')
    expect(getFactionAttitude(50).label).toBe('持重观望')
    expect(getFactionAttitude(70).label).toBe('恭顺听命')
    expect(getFactionAttitude(90).label).toBe('誓死拥戴')
  })
})
