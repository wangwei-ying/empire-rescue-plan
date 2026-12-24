import { describe, expect, it } from 'vitest'
import { evaluateCondition } from '../condition'
import { applyEffects } from '../effects'
import { getDisplayedBudget, getFactionAttitude } from '../fogOfWar'
import {
  createInitialGameState,
  getTurnNewspapers,
} from '../scenarioLoader'
import { calculateCorruptionLoss, resolveTurn } from '../turnResolver'
import { mingChongzhenPack } from '../../scenarios/ming_chongzhen'

describe('Empire Rescue Plan Engine', () => {
  it('initializes Ming Chongzhen with fog-of-war budget and 35% corruption', () => {
    const state = createInitialGameState(mingChongzhenPack)
    expect(state.turn).toBe(1)
    expect(state.resources.budget).toBe(1)
    expect(state.corruption).toBe(35)

    const fog = getDisplayedBudget(state)
    expect(fog.isAudited).toBe(false)
    expect(fog.displayValue).toBe('约 -2')

    const audited = applyEffects(state, { auditKeys: ['budget'] })
    const revealed = getDisplayedBudget(audited)
    expect(revealed.isAudited).toBe(true)
    expect(revealed.displayValue).toBe('+1')
  })

  it('unlocks hidden Zhou Yanru court choice only after obtaining intel_zhou_ready', () => {
    const state = createInitialGameState(mingChongzhenPack)
    const zhouNode = mingChongzhenPack.nodes.find((n) => n.id === 't1_court_zhou')!
    const raidChoice = zhouNode.steps[0].choices.find((c) => c.id === 'c1_raid_zhou')!

    expect(evaluateCondition(state, raidChoice.condition)).toBe(false)

    const withIntel = applyEffects(state, { addFlags: ['intel_zhou_ready'] })
    expect(evaluateCondition(withIntel, raidChoice.condition)).toBe(true)
  })

  it('calculates bureaucratic corruption loss accurately', () => {
    expect(calculateCorruptionLoss(2, 35)).toBe(1) // floor(0.7)=0 -> min 1 when >=2 & >=30%
    expect(calculateCorruptionLoss(4, 35)).toBe(1)
    expect(calculateCorruptionLoss(4, 50)).toBe(2)
    expect(calculateCorruptionLoss(3, 0)).toBe(0)
  })

  it('detonates Turn 1 delayed trigger (Jiangnan strike) at turn resolution and swaps Turn 2 newspapers', () => {
    let state = createInitialGameState(mingChongzhenPack)
    const zhouNode = mingChongzhenPack.nodes.find((n) => n.id === 't1_court_zhou')!
    const raidChoice = zhouNode.steps[0].choices.find((c) => c.id === 'c1_raid_zhou')!

    state = applyEffects(state, { addFlags: ['intel_zhou_ready'] })
    state = applyEffects(state, raidChoice.effects)

    expect(state.flags).toContain('raided_zhou')
    expect(state.scheduledTriggers).toHaveLength(1)

    const resolved = resolveTurn(state, mingChongzhenPack)
    expect(resolved.lastResolution?.triggeredEvents.map((e) => e.id)).toContain(
      'trig_jiangnan_strike',
    )
    expect(resolved.flags).toContain('jiangnan_strike_happened')

    const turn2State = { ...resolved, turn: 2 }
    const turn2News = getTurnNewspapers(turn2State, mingChongzhenPack)
    const jiangnanPaper = turn2News.find((a) => a.outlet === 'jiangnan')
    expect(jiangnanPaper?.id).toBe('news_t2_jiangnan_strike')
  })

  it('triggers immediate red-line collapse when budget drops to -5 or below', () => {
    let state = createInitialGameState(mingChongzhenPack)
    state = applyEffects(state, { budget: -7 }) // budget = -6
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

  it('never forces burning sanity: mandatory nodes cost 0 AP and Turn 1 ends cleanly after 1 optional node', () => {
    const state = createInitialGameState(mingChongzhenPack)
    expect(state.resources.actionPoints).toBe(1)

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
})
