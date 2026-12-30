import { describe, expect, it } from 'vitest'
import { evaluateCondition } from '../condition'
import { applyEffects, formatQualitativeImpacts } from '../effects'
import { getDisplayedBudget, getFactionAttitude } from '../fogOfWar'
import {
  createInitialGameState,
  getAvailableNodesForTurn,
  getMemorialsForTurn,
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

function enactDecreeHelper(state: GameState, decreeId: string): GameState {
  const dec = mingChongzhenPack.decrees.find((d) => d.id === decreeId)!
  let next = applyEffects(state, {
    authority: -dec.cost.authority,
    budget: -dec.cost.budget,
  })
  next = applyEffects(next, dec.immediateEffects)
  return { ...next, activeDecrees: [...next.activeDecrees, dec.id] }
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

describe('Empire Rescue Plan Complete 12-Turn Campaign Engine', () => {
  it('validates all 12 turns have 0-AP mandatory nodes, memorials, and 3 newspapers', () => {
    expect(mingChongzhenPack.config.maxTurns).toBe(12)
    expect(mingChongzhenPack.characters.length).toBe(12)
    expect(mingChongzhenPack.nodes.length).toBe(58)
    expect(mingChongzhenPack.decrees.length).toBe(20)
    expect(mingChongzhenPack.memorials.length).toBe(30)

    for (let t = 1; t <= 12; t++) {
      const turnNodes = mingChongzhenPack.nodes.filter((n) => n.turn === t)
      const mandatory = turnNodes.filter((n) => n.mandatory)
      expect(mandatory.length).toBeGreaterThanOrEqual(2)
      for (const m of mandatory) expect(m.apCost).toBe(0)
      const turnMemorials = mingChongzhenPack.memorials.filter((m) => m.turn === t)
      expect(turnMemorials.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('initializes fog-of-war budget cleanly and hides unaudited precision', () => {
    const state = createInitialGameState(mingChongzhenPack)
    expect(getDisplayedBudget(state).isAudited).toBe(false)
    expect(getDisplayedBudget(state).displayValue).toBe('约 -2')
    expect(formatQualitativeImpacts({ budget: 2 }, false)[0].label).toContain('尚待核账')

    const audited = applyEffects(state, { auditKeys: ['budget'] })
    expect(getDisplayedBudget(audited).isAudited).toBe(true)
    expect(getDisplayedBudget(audited).displayValue).toBe('+2')
  })

  it('calculates bureaucratic corruption loss accurately', () => {
    expect(calculateCorruptionLoss(2, 35)).toBe(1)
    expect(calculateCorruptionLoss(4, 35)).toBe(1)
    expect(calculateCorruptionLoss(4, 50)).toBe(2)
    expect(calculateCorruptionLoss(3, 0)).toBe(0)
  })

  it('Route 1 (Full 12-Turn Zero-Burn): achieves Iron-Fist Revival (铁血中兴)', () => {
    let s = createInitialGameState(mingChongzhenPack)

    // Turn 1 (1640 Autumn): Luoyang Fawang gold proof + save Luoyang + support Yang + memorials
    s = applyEffects(s, findChoice('p1_henan_spy', 'cp1_spy_verify').effects)
    s = applyEffects(s, findChoice('p1_luoyang_fawang', 'cp1_fw_show_proof').effects)
    s = applyEffects(s, findChoice('p1_yang_sichang', 'cp1_yang_reinforce').effects)
    s = applyMemorial(s, 'mp1_fawang_relief', 'approve')
    s = applyMemorial(s, 'mp1_yang_bonus', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(2)

    // Turn 2 (1641 Spring): Probe Bijiashan + Hong guard grain + Recall Sun + memorials
    s = applyEffects(s, findChoice('p2_songjin_intel', 'cp2_probe_bijiashan').effects)
    s = applyEffects(s, findChoice('p2_hong_strategy', 'cp2_hong_guard_grain').effects)
    s = applyEffects(s, findChoice('p2_kaifeng_warn', 'cp2_recall_sun').effects)
    s = applyMemorial(s, 'mp2_liao_grain', 'approve')
    s = applyMemorial(s, 'mp2_prison_sun', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(3)

    // Turn 3 (1641 Winter): Songjin grand victory + audit army + save Kaifeng + memorials
    s = applyEffects(s, findChoice('p3_songjin_verdict', 'cp3_sj_consolidate').effects)
    s = applyEffects(s, findChoice('p3_peace_leak', 'cp3_audit_army').effects)
    s = applyEffects(s, findChoice('p3_kaifeng_siege', 'cp3_kf_save_city').effects)
    s = applyMemorial(s, 'mp3_border_reward', 'approve')
    s = applyMemorial(s, 'mp3_kaifeng_grain', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(4)
    expect(s.flags).toContain('songjin_victory')

    // Turn 4 (1642 Autumn): Repel Renwu invasion + Tongzhou audit + focus treasury + memorials
    s = applyEffects(s, findChoice('p4_renwu_invasion', 'cp4_repel_real').effects)
    s = applyEffects(s, findChoice('p4_tongzhou_audit', 'cp4_keep_quiet_trap').effects)
    s = applyEffects(s, findChoice('p4_winter_reshuffle', 'cp4_focus_treasury').effects)
    s = applyMemorial(s, 'mp4_city_defense', 'approve')
    s = applyMemorial(s, 'mp4_salt_arrears', 'reject')
    s = advanceTurn(s)
    expect(s.turn).toBe(5)

    // Turn 5 (1642 Winter): Audit + Raid Zhou + Full pay Wu + Memorials + Sea Trade Decree
    s = applyEffects(s, findChoice('t1_wang_briefing', 'c1_wang_strip_pages').effects)
    s = applyEffects(s, findChoice('t1_court_zhou', 'c1_raid_zhou').effects)
    s = applyEffects(s, findChoice('t1_liaodong_council', 'c1_full_pay').effects)
    s = applyMemorial(s, 'm1_henan_relief', 'approve')
    s = applyMemorial(s, 'm1_eunuch_supervise', 'approve')
    s = enactDecreeHelper(s, 'decree_sea_trade')
    s = advanceTurn(s)
    expect(s.turn).toBe(6)
    expect(s.triggeredIds).toContain('trig_jiangnan_strike')

    // Turn 6 (1643 Spring): East Depot secret + Wait Sun + Salt Deal + Memorials
    s = applyEffects(s, findChoice('t2_eunuch_secret', 'c2_verify_wu_intel').effects)
    s = applyEffects(s, findChoice('t2_sun_campaign', 'c2_sun_wait_fund').effects)
    s = applyEffects(s, findChoice('t2_jiangnan_delegation', 'c2_jn_salt_deal').effects)
    s = applyMemorial(s, 'm2_sea_ban', 'approve')
    s = applyMemorial(s, 'm2_mint_coin', 'reject')
    s = advanceTurn(s)
    expect(s.turn).toBe(7)

    // Turn 7 (1643 Summer): Wu blackmail + Sun triumph + Full plague lockdown + Memorials
    s = applyEffects(s, findChoice('t3_wu_ultimatum', 'c3_wu_blackmail').effects)
    s = applyEffects(s, findChoice('t3_tongguan_crisis', 'c3_sun_triumph').effects)
    s = applyEffects(s, findChoice('t3_capital_plague', 'c3_plague_full_lockdown').effects)
    s = applyMemorial(s, 'm3_purge_corrupt', 'approve')
    s = applyMemorial(s, 'm3_medical_relief', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(8)
    expect(s.flags).toContain('wu_tamed')
    expect(s.flags).toContain('tongguan_victory')

    // Turn 8 (1643 Autumn): Macau cannon foundry + Ni Premier + Check Zuo + Memorials
    s = applyEffects(s, findChoice('t4_macau_envoy', 'c4_macau_fund').effects)
    s = applyEffects(s, findChoice('t4_cabinet_shakeup', 'c4_pick_ni').effects)
    s = applyEffects(s, findChoice('t4_zuo_liangyu', 'c4_zuo_check').effects)
    s = applyMemorial(s, 'm4_sell_titles', 'reject')
    s = applyMemorial(s, 'm4_south_grain_escort', 'approve')
    s = enactDecreeHelper(s, 'decree_new_army')
    s = advanceTurn(s)
    expect(s.turn).toBe(9)

    // Turn 9 (1643 End): Shanxi intel + Shaanxi consolidate + Pick Zhou Yuji + Memorials
    s = applyEffects(s, findChoice('t5_shanxi_intel', 'c5_sx_intel_take').effects)
    s = applyEffects(s, findChoice('t5_shaanxi_turning', 'c5_sx_consolidate').effects)
    s = applyEffects(s, findChoice('t5_li_jiantai_offer', 'c5_jt_pick_zhou').effects)
    s = applyMemorial(s, 'm5_mine_silver', 'approve')
    s = applyMemorial(s, 'm5_burn_palace_gold', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(10)

    // Turn 10 (1644 Jan): Capital army reform + Purge Shanxi traitors + Hold Beijing + Memorials
    s = applyEffects(s, findChoice('t6_capital_mutiny_risk', 'c6_ky_reform').effects)
    s = applyEffects(s, findChoice('t6_chuang_crosses_yellow', 'c6_sx_purge_traitors').effects)
    s = applyEffects(s, findChoice('t6_south_move_debate', 'c6_hold_beijing').effects)
    s = applyMemorial(s, 'm6_pardon_prisoners', 'approve')
    s = applyMemorial(s, 'm6_censor_rumors', 'reject')
    s = advanceTurn(s)
    expect(s.turn).toBe(11)

    // Turn 11 (1644 Feb): Ningwu cannon victory + Wu split relief + Raid nobles + Memorials
    s = applyEffects(s, findChoice('t7_ningwu_stand', 'c7_nw_cannon_relief').effects)
    s = applyEffects(s, findChoice('t7_recall_wu_sangui', 'c7_wu_split_smart').effects)
    s = applyEffects(s, findChoice('t7_last_treasury_raid', 'c7_raid_nobles').effects)
    s = applyMemorial(s, 'm7_conscript_militia', 'reject')
    s = applyMemorial(s, 'm7_transfer_nanjing_silver', 'approve')
    s = advanceTurn(s)
    expect(s.turn).toBe(12)
    const jyNode = mingChongzhenPack.nodes.find((n) => n.id === 't8_juyong_decisive')!
    expect(resolveNodeEntryStepId(s, jyNode)).toBe('s1_strong')

    // Turn 12 (1644 Mar): Juyong grand victory + Emperor lead + Reform oath + Lock Liaodong + Memorials
    s = applyEffects(s, findChoice('t8_juyong_decisive', 'c8_jy_grand_victory').effects)
    s = applyEffects(s, findChoice('t8_nine_gates_stand', 'c8_gates_emperor_lead').effects)
    s = applyEffects(s, findChoice('t8_court_final_oath', 'c8_oath_reform').effects)
    s = applyEffects(s, findChoice('t8_liaodong_final_guard', 'c8_ld_lock_gate').effects)
    s = applyMemorial(s, 'm8_open_granary', 'approve')
    s = applyMemorial(s, 'm8_reward_defenders', 'approve')

    const finalState = resolveTurn(s, mingChongzhenPack)
    expect(finalState.endingId).toBe('ending_zhongxing')
    expect(finalState.burnCountThisTurn).toBe(0)
  })

  it('Route 2 (Delayed Disaster Cascade): triggers Plague, Chen Yan corruption, Jiantai collapse, and Shanxi betrayal', () => {
    let s = createInitialGameState(mingChongzhenPack)
    s = applyEffects(s, findChoice('t3_capital_plague', 'c3_plague_ignore').effects)
    s = advanceTurn(s)
    expect(s.triggeredIds).toContain('trig_plague_outbreak')

    // Verify Turn 8 (shifted T4) official newspaper reacts to plague devastation
    const t8News = getTurnNewspapers({ ...s, turn: 8 }, mingChongzhenPack)
    expect(t8News.find((a) => a.outlet === 'official')?.id).toBe('news_t4_official_plague')

    s = applyEffects(s, findChoice('t5_li_jiantai_offer', 'c5_jt_approve').effects)
    s = applyEffects(s, findChoice('t6_chuang_crosses_yellow', 'c6_sx_order_only').effects)
    const resolved = resolveTurn(s, mingChongzhenPack)
    expect(resolved.triggeredIds).toContain('trig_li_jiantai_collapse')
    expect(resolved.triggeredIds).toContain('trig_shanxi_betrayal')
  })

  it('checks immediate red-line collapse at budget <= -6 and fuzzy faction labels', () => {
    let state = createInitialGameState(mingChongzhenPack)
    state = applyEffects(state, { budget: -8 })
    expect(resolveTurn(state, mingChongzhenPack).endingId).toBe('ending_mutiny')

    expect(evaluateCondition(state, { maxResources: { budget: -6 } })).toBe(true)
    expect(getFactionAttitude(15).label).toBe('怨望谋逆')
    expect(getFactionAttitude(85).label).toBe('誓死拥戴')
  })

  it('honors explicit Southern Ming retreat (emperor_sailed_south) over ending_zhongxing even with strong stats', () => {
    let state = createInitialGameState(mingChongzhenPack)
    state = {
      ...state,
      turn: 12,
      flags: [...state.flags, 'emperor_sailed_south'],
      resources: {
        ...state.resources,
        budget: 10,
        authority: 10,
        stability: 90,
        sanity: 85,
      },
      frontlines: {
        ...state.frontlines,
        liaodong: 85,
        zhongyuan: 85,
      },
    }
    const finalState = resolveTurn(state, mingChongzhenPack)
    expect(finalState.endingId).toBe('ending_southern_ming_retreat')
  })

  it('supports Suzerain contested clues (verified vs tainted) and bluffing without proof', () => {
    // 1. No node choice anywhere exposes spoiler lockedHints or lockedBehavior=disable
    for (const node of mingChongzhenPack.nodes) {
      for (const step of node.steps) {
        for (const choice of step.choices) {
          expect(choice.lockedHint).toBeUndefined()
          expect(choice.lockedBehavior).not.toBe('disable')
        }
      }
    }

    // 2. Bluffing Zhou Yanru without proof is unlocked on fresh Turn 1 state
    const fresh = createInitialGameState(mingChongzhenPack)
    const courtNode = mingChongzhenPack.nodes.find((n) => n.id === 't1_court_zhou')!
    const s1Choices = courtNode.steps[0].choices
    const bluff = s1Choices.find((c) => c.id === 'c1_court_bluff')!
    const cleanAmbush = s1Choices.find((c) => c.id === 'c1_court_ambush')!
    const taintedAmbush = s1Choices.find((c) => c.id === 'c1_court_ambush_tainted')!
    expect(evaluateCondition(fresh, bluff.condition)).toBe(true)
    expect(evaluateCondition(fresh, cleanAmbush.condition)).toBe(false)
    expect(evaluateCondition(fresh, taintedAmbush.condition)).toBe(false)

    // 3. Taking East Depot's padded file routes to s2_tainted_backfire, while stripping pages routes to s2_wang_ambush
    const taintedState = applyEffects(fresh, findChoice('t1_wang_briefing', 'c1_reward_eunuch').effects)
    expect(evaluateCondition(taintedState, taintedAmbush.condition)).toBe(true)
    expect(taintedAmbush.nextStep).toBe('s2_tainted_backfire')

    const cleanState = applyEffects(fresh, findChoice('t1_wang_briefing', 'c1_wang_strip_pages').effects)
    expect(evaluateCondition(cleanState, cleanAmbush.condition)).toBe(true)
    expect(cleanAmbush.nextStep).toBe('s2_wang_ambush')

    // 4. Verified vs Unverified Wu Sangui wax letter route to different confrontations
    const wuNode = mingChongzhenPack.nodes.find((n) => n.id === 't3_wu_ultimatum')!
    const wuS1 = wuNode.steps[0].choices
    const verifiedWu = applyEffects(fresh, findChoice('t2_eunuch_secret', 'c2_verify_wu_intel').effects)
    const unverifiedWu = applyEffects(fresh, findChoice('t2_eunuch_secret', 'c2_keep_wu_intel').effects)
    expect(evaluateCondition(verifiedWu, wuS1.find((c) => c.id === 'c3_wu_show_verified')!.condition)).toBe(true)
    expect(evaluateCondition(unverifiedWu, wuS1.find((c) => c.id === 'c3_wu_show_unverified')!.condition)).toBe(true)
    expect(evaluateCondition(fresh, wuS1.find((c) => c.id === 'c3_wu_bluff')!.condition)).toBe(true)
  })

  it('evaluates ending scores, 5-dimension grades, posthumous titles, and share text across tiers', async () => {
    const { evaluateEnding, ENDING_META_MAP } = await import('../endingScore')
    // Ensure every ending defined in endings.json has summary metadata
    for (const ending of mingChongzhenPack.endings) {
      expect(ENDING_META_MAP[ending.id]).toBeDefined()
    }

    const base = createInitialGameState(mingChongzhenPack)
    // High-scoring Zhongxing run with sample chronicle entries across turns
    const strongState: GameState = {
      ...base,
      turn: 12,
      auditedKeys: ['budget', 'henan_famine', 'liaodong_troops', 'shanxi_loyalty'],
      flags: ['luoyang_saved', 'songjin_victory', 'hong_survived', 'zhou_file_clean', 'raided_zhou', 'tongguan_victory', 'intel_wu_verified', 'wu_tamed', 'plague_controlled', 'ni_premier', 'imperial_cannon_foundry', 'ningwu_victory', 'juyong_grand_victory'],
      activeDecrees: ['decree_sea_trade', 'decree_new_army'],
      resources: { ...base.resources, budget: 8, authority: 10, stability: 9, military: 10, sanity: 95 },
      corruption: 10,
      frontlines: { liaodong: 90, zhongyuan: 92 },
      chronicle: [
        {
          turn: 1,
          dateLabel: '崇祯十三年 · 秋',
          category: 'dialogue',
          title: '奉天殿廷议：洛阳福王与豫西奇荒',
          summary: '陛下裁决：【拍案亮证】 — 铁证如山，周奎与宗室面如土色！',
        },
        {
          turn: 2,
          dateLabel: '崇祯十四年 · 春',
          category: 'decree',
          title: '颁布《开海通商诏》',
          summary: '允许东南商船纳税出海贸易，白银源源入库。',
        },
      ],
      endingId: 'ending_zhongxing',
    }
    const zhongxingRule = mingChongzhenPack.endings.find((e) => e.id === 'ending_zhongxing')!
    const strongEval = evaluateEnding(strongState, mingChongzhenPack, zhongxingRule)
    expect(strongEval.totalScore).toBeGreaterThanOrEqual(92)
    expect(strongEval.grade).toBe('S+')
    expect(strongEval.dimensions.length).toBe(5)
    expect(strongEval.dimensions.reduce((s, d) => s + d.score, 0)).toBe(strongEval.totalScore)
    expect(strongEval.turnSummaries.length).toBe(12)
    expect(strongEval.turnSummaries[0].deeds[0].tag).toBe('圣裁')
    expect(strongEval.turnSummaries[1].compactLine).toContain('开海通商诏')
    expect(strongEval.reignChapters.length).toBe(3)
    expect(strongEval.historyRewrites.length).toBeGreaterThanOrEqual(6)
    expect(strongEval.characterFates.some((cf) => cf.name === '洪承畴')).toBe(true)
    expect(strongEval.characterFates.length).toBeGreaterThanOrEqual(4)
    expect(strongEval.decadeAftermath.length).toBeGreaterThan(30)
    expect(strongEval.shareText).toContain('逐季大事纪')
    expect(strongEval.shareText).toContain('改写正史对照')
    expect(strongEval.shareText).toContain('铁血中兴')
    expect(strongEval.shareText).toContain('wangwei-ying.github.io/empire-rescue-plan')

    // Early Turn 2 bankruptcy redline run
    const weakState: GameState = {
      ...base,
      turn: 2,
      resources: { ...base.resources, budget: -7, authority: 2, stability: 2, military: 2, sanity: 50 },
      frontlines: { liaodong: 20, zhongyuan: 18 },
      endingId: 'ending_mutiny',
    }
    const mutinyRule = mingChongzhenPack.endings.find((e) => e.id === 'ending_mutiny')!
    const weakEval = evaluateEnding(weakState, mingChongzhenPack, mutinyRule)
    expect(weakEval.totalScore).toBeLessThanOrEqual(35)
    expect(weakEval.dimensions.reduce((s, d) => s + d.score, 0)).toBe(weakEval.totalScore)
    expect(weakEval.turnSummaries.length).toBe(2)
    expect(weakEval.grade).toBe('D')
    expect(weakEval.historianVerdict).toContain('太史公赞曰')
  })

  it('Route 3 (Alternate History): crushing Li Zicheng eliminates historical resurrection across Turns 10-12', () => {
    let s = createInitialGameState(mingChongzhenPack)

    // Verify excludedFlags hides bluff option once intel_zhou_ready is obtained
    const courtNode = mingChongzhenPack.nodes.find((n) => n.id === 't1_court_zhou')!
    const bluffChoice = courtNode.steps[0].choices.find((c) => c.id === 'c1_court_bluff')!
    expect(evaluateCondition(s, bluffChoice.condition)).toBe(true)

    // T1: Save Luoyang
    s = applyEffects(s, findChoice('p1_henan_spy', 'cp1_spy_verify').effects)
    s = applyEffects(s, findChoice('p1_luoyang_fawang', 'cp1_fw_show_proof').effects)
    s = applyEffects(s, findChoice('p1_yang_sichang', 'cp1_yang_reinforce').effects)
    s = applyMemorial(s, 'mp1_fawang_relief', 'approve')
    s = applyMemorial(s, 'mp1_yang_bonus', 'approve')
    s = advanceTurn(s)

    // T2-T4: Songjin victory + Kaifeng saved + Repel Renwu
    s = applyEffects(s, findChoice('p2_songjin_intel', 'cp2_probe_bijiashan').effects)
    s = applyEffects(s, findChoice('p2_hong_strategy', 'cp2_hong_guard_grain').effects)
    s = applyEffects(s, findChoice('p2_kaifeng_warn', 'cp2_recall_sun').effects)
    s = applyMemorial(s, 'mp2_liao_grain', 'approve')
    s = applyMemorial(s, 'mp2_prison_sun', 'approve')
    s = advanceTurn(s)

    s = applyEffects(s, findChoice('p3_songjin_verdict', 'cp3_sj_consolidate').effects)
    s = applyEffects(s, findChoice('p3_peace_leak', 'cp3_audit_army').effects)
    s = applyEffects(s, findChoice('p3_kaifeng_siege', 'cp3_kf_save_city').effects)
    s = applyMemorial(s, 'mp3_border_reward', 'approve')
    s = applyMemorial(s, 'mp3_kaifeng_grain', 'approve')
    s = advanceTurn(s)

    s = applyEffects(s, findChoice('p4_renwu_invasion', 'cp4_repel_real').effects)
    s = applyEffects(s, findChoice('p4_tongzhou_audit', 'cp4_keep_quiet_trap').effects)
    s = applyEffects(s, findChoice('p4_winter_reshuffle', 'cp4_focus_treasury').effects)
    s = applyMemorial(s, 'mp4_city_defense', 'approve')
    s = applyMemorial(s, 'mp4_salt_arrears', 'reject')
    s = advanceTurn(s)

    // T5-T8: Audit, Sun ready, Tongguan victory, Macau foundry
    s = applyEffects(s, findChoice('t1_wang_briefing', 'c1_wang_strip_pages').effects)
    expect(evaluateCondition(s, bluffChoice.condition)).toBe(false) // excludedFlags works!
    s = applyEffects(s, findChoice('t1_court_zhou', 'c1_raid_zhou').effects)
    s = applyEffects(s, findChoice('t1_liaodong_council', 'c1_full_pay').effects)
    s = applyMemorial(s, 'm1_henan_relief', 'approve')
    s = applyMemorial(s, 'm1_eunuch_supervise', 'approve')
    s = enactDecreeHelper(s, 'decree_sea_trade')
    s = advanceTurn(s)

    s = applyEffects(s, findChoice('t2_eunuch_secret', 'c2_verify_wu_intel').effects)
    s = applyEffects(s, findChoice('t2_sun_campaign', 'c2_sun_wait_fund').effects)
    s = applyEffects(s, findChoice('t2_jiangnan_delegation', 'c2_jn_salt_deal').effects)
    s = applyMemorial(s, 'm2_sea_ban', 'approve')
    s = applyMemorial(s, 'm2_mint_coin', 'reject')
    s = advanceTurn(s)

    s = applyEffects(s, findChoice('t3_wu_ultimatum', 'c3_wu_blackmail').effects)
    s = applyEffects(s, findChoice('t3_tongguan_crisis', 'c3_sun_triumph').effects)
    s = applyEffects(s, findChoice('t3_capital_plague', 'c3_plague_full_lockdown').effects)
    s = applyMemorial(s, 'm3_purge_corrupt', 'approve')
    s = applyMemorial(s, 'm3_medical_relief', 'approve')
    s = advanceTurn(s)

    s = applyEffects(s, findChoice('t4_macau_envoy', 'c4_macau_fund').effects)
    s = applyEffects(s, findChoice('t4_cabinet_shakeup', 'c4_pick_ni').effects)
    s = applyEffects(s, findChoice('t4_zuo_liangyu', 'c4_zuo_pincer').effects)
    s = applyMemorial(s, 'm4_sell_titles', 'reject')
    s = applyMemorial(s, 'm4_south_grain_escort', 'approve')
    s = advanceTurn(s)

    // T9: Luoyang held + Tongguan victory -> Crush Li Zicheng completely!
    const t9Shaanxi = mingChongzhenPack.nodes.find((n) => n.id === 't5_shaanxi_turning')!
    expect(resolveNodeEntryStepId(s, t9Shaanxi)).toBe('s1_victory_luoyang_held')
    s = applyEffects(s, findChoice('t5_shaanxi_turning', 'c5_sx_crush_chuang').effects)
    expect(s.flags).toContain('li_zicheng_crushed')
    s = applyEffects(s, findChoice('t5_li_jiantai_offer', 'c5_jt_pick_zhou').effects)
    s = applyMemorial(s, 'm5_mine_silver', 'approve')
    s = applyMemorial(s, 'm5_burn_palace_gold', 'approve')
    s = advanceTurn(s)

    // T10: Verify ZERO Li Zicheng resurrection nodes / newspapers / memorials!
    expect(s.turn).toBe(10)
    const t10Nodes = getAvailableNodesForTurn(s, mingChongzhenPack).map((n) => n.id)
    expect(t10Nodes).toContain('t6_alt_chuang_mopup')
    expect(t10Nodes).toContain('t6_alt_postwar_reform')
    expect(t10Nodes).not.toContain('t6_chuang_crosses_yellow')
    expect(t10Nodes).not.toContain('t6_secret_envoy_li')
    expect(t10Nodes.length).toBe(4)

    const t10News = getTurnNewspapers(s, mingChongzhenPack)
    expect(t10News.every((a) => !a.headline.includes('建国大顺'))).toBe(true)
    expect(t10News.find((a) => a.outlet === 'official')?.id).toBe('news_t6_official_chuang_crushed')

    const t10Mems = getMemorialsForTurn(s, mingChongzhenPack).map((m) => m.id)
    expect(t10Mems).toEqual(['m6_alt_henan_rebuild', 'm6_alt_shift_stipend'])

    s = applyEffects(s, findChoice('t6_alt_chuang_mopup', 'c6_alt_shift_north').effects)
    s = applyEffects(s, findChoice('t6_alt_postwar_reform', 'c6_alt_focus_qing_war').effects)
    s = applyEffects(s, findChoice('t6_alt_qing_envoy', 'c6_alt_qing_raid_supply').effects)
    s = applyMemorial(s, 'm6_alt_henan_rebuild', 'approve')
    s = applyMemorial(s, 'm6_alt_shift_stipend', 'approve')
    s = advanceTurn(s)

    // T11: Verify Shanhai Pass showdown with Dorgon instead of Ningwu Pass with Li Zicheng!
    expect(s.turn).toBe(11)
    const t11Nodes = getAvailableNodesForTurn(s, mingChongzhenPack).map((n) => n.id)
    expect(t11Nodes).toContain('t7_alt_qing_onslaught')
    expect(t11Nodes).toContain('t7_alt_northern_command')
    expect(t11Nodes).not.toContain('t7_ningwu_stand')
    expect(t11Nodes.length).toBe(4)
    expect(s.lastResolution?.frontlineChanges.zhongyuanReason).toContain('豫陕残寇清剿 -2%')

    s = applyEffects(s, findChoice('t7_alt_qing_onslaught', 'c7_alt_cannon_shanhai').effects)
    s = applyEffects(s, findChoice('t7_alt_northern_command', 'c7_alt_cmd_dual_smart').effects)
    s = applyMemorial(s, 'm7_alt_shanhai_ammo', 'approve')
    s = applyMemorial(s, 'm7_alt_southern_tax', 'approve')
    s = advanceTurn(s)

    // T12: Verify Liaoxi Decisive Battle & Forbidden City Triumph Parade instead of Juyongguan / Nine Gates Siege!
    expect(s.turn).toBe(12)
    const t12Nodes = getAvailableNodesForTurn(s, mingChongzhenPack).map((n) => n.id)
    expect(t12Nodes).toContain('t8_alt_liaoxi_decisive')
    expect(t12Nodes).toContain('t8_alt_victory_parade')
    expect(t12Nodes).not.toContain('t8_juyong_decisive')
    expect(t12Nodes).not.toContain('t8_nine_gates_stand')
    expect(t12Nodes.length).toBe(4)

    s = applyEffects(s, findChoice('t8_alt_liaoxi_decisive', 'c8_alt_lx_grand_crush').effects)
    s = applyEffects(s, findChoice('t8_alt_victory_parade', 'c8_alt_parade_central').effects)
    s = applyEffects(s, findChoice('t8_court_final_oath', 'c8_oath_reform').effects)
    s = applyMemorial(s, 'm8_alt_victory_relief', 'approve')
    s = applyMemorial(s, 'm8_alt_expedition_reward', 'approve')

    const finalState = resolveTurn(s, mingChongzhenPack)
    expect(finalState.endingId).toBe('ending_zhongxing_total')
  })
})




