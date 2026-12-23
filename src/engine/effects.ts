import {
  RESOURCE_BOUNDS,
  type DebuffId,
  type EffectPayload,
  type FactionId,
  type GameState,
} from './schema'

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val))
}

export function deriveDebuffs(sanity: number): DebuffId[] {
  const debuffs: DebuffId[] = []
  if (sanity <= 40) debuffs.push('paranoia')
  if (sanity <= 20) debuffs.push('exhausted')
  return debuffs
}

export function applyEffects(
  state: GameState,
  effects?: EffectPayload,
): GameState {
  if (!effects) return state

  const nextResources = { ...state.resources }
  if (effects.budget !== undefined) {
    nextResources.budget = clamp(
      nextResources.budget + effects.budget,
      RESOURCE_BOUNDS.budget.min,
      RESOURCE_BOUNDS.budget.max,
    )
  }
  if (effects.authority !== undefined) {
    nextResources.authority = clamp(
      nextResources.authority + effects.authority,
      RESOURCE_BOUNDS.authority.min,
      RESOURCE_BOUNDS.authority.max,
    )
  }
  if (effects.stability !== undefined) {
    nextResources.stability = clamp(
      nextResources.stability + effects.stability,
      RESOURCE_BOUNDS.stability.min,
      RESOURCE_BOUNDS.stability.max,
    )
  }
  if (effects.military !== undefined) {
    nextResources.military = clamp(
      nextResources.military + effects.military,
      RESOURCE_BOUNDS.military.min,
      RESOURCE_BOUNDS.military.max,
    )
  }
  if (effects.sanity !== undefined) {
    nextResources.sanity = clamp(
      nextResources.sanity + effects.sanity,
      RESOURCE_BOUNDS.sanity.min,
      RESOURCE_BOUNDS.sanity.max,
    )
  }

  const nextCorruption =
    effects.corruption !== undefined
      ? clamp(
          state.corruption + effects.corruption,
          RESOURCE_BOUNDS.corruption.min,
          RESOURCE_BOUNDS.corruption.max,
        )
      : state.corruption

  const nextFactions = { ...state.factions }
  if (effects.factions) {
    for (const [k, delta] of Object.entries(effects.factions)) {
      if (delta === undefined) continue
      const key = k as FactionId
      nextFactions[key] = clamp(
        nextFactions[key] + delta,
        RESOURCE_BOUNDS.faction.min,
        RESOURCE_BOUNDS.faction.max,
      )
    }
  }

  const nextFrontlines = { ...state.frontlines }
  if (effects.frontlines) {
    if (effects.frontlines.liaodong !== undefined) {
      nextFrontlines.liaodong = clamp(
        nextFrontlines.liaodong + effects.frontlines.liaodong,
        RESOURCE_BOUNDS.frontline.min,
        RESOURCE_BOUNDS.frontline.max,
      )
    }
    if (effects.frontlines.zhongyuan !== undefined) {
      nextFrontlines.zhongyuan = clamp(
        nextFrontlines.zhongyuan + effects.frontlines.zhongyuan,
        RESOURCE_BOUNDS.frontline.min,
        RESOURCE_BOUNDS.frontline.max,
      )
    }
  }

  const nextCompass = { ...state.compass }
  if (effects.compass) {
    if (effects.compass.central !== undefined) {
      nextCompass.central = clamp(
        nextCompass.central + effects.compass.central,
        RESOURCE_BOUNDS.compass.min,
        RESOURCE_BOUNDS.compass.max,
      )
    }
    if (effects.compass.pragmatic !== undefined) {
      nextCompass.pragmatic = clamp(
        nextCompass.pragmatic + effects.compass.pragmatic,
        RESOURCE_BOUNDS.compass.min,
        RESOURCE_BOUNDS.compass.max,
      )
    }
  }

  const flagSet = new Set(state.flags)
  if (effects.addFlags) {
    for (const f of effects.addFlags) flagSet.add(f)
  }
  if (effects.removeFlags) {
    for (const f of effects.removeFlags) flagSet.delete(f)
  }

  const auditSet = new Set(state.auditedKeys)
  if (effects.auditKeys) {
    for (const k of effects.auditKeys) auditSet.add(k)
  }

  const nextScheduled = [...state.scheduledTriggers]
  if (effects.scheduleTriggers) {
    for (const st of effects.scheduleTriggers) {
      const targetTurn = state.turn + st.delayTurns
      const exists = nextScheduled.some(
        (item) => item.triggerId === st.triggerId && item.triggerTurn === targetTurn,
      )
      if (!exists) {
        nextScheduled.push({
          triggerId: st.triggerId,
          triggerTurn: targetTurn,
        })
      }
    }
  }

  return {
    ...state,
    resources: nextResources,
    corruption: nextCorruption,
    factions: nextFactions,
    frontlines: nextFrontlines,
    compass: nextCompass,
    debuffs: deriveDebuffs(nextResources.sanity),
    flags: Array.from(flagSet),
    auditedKeys: Array.from(auditSet),
    scheduledTriggers: nextScheduled,
  }
}

export function formatVisibleEffectTags(effects?: EffectPayload): Array<{
  label: string
  tone: 'positive' | 'negative' | 'neutral'
}> {
  if (!effects) return []
  const tags: Array<{ label: string; tone: 'positive' | 'negative' | 'neutral' }> = []
  const pushNum = (name: string, val?: number, invertTone = false, suffix = '') => {
    if (!val) return
    const sign = val > 0 ? '+' : ''
    const isPos = invertTone ? val < 0 : val > 0
    tags.push({
      label: `${name} ${sign}${val}${suffix}`,
      tone: isPos ? 'positive' : 'negative',
    })
  }
  pushNum('国库', effects.budget)
  pushNum('权威', effects.authority)
  pushNum('民心', effects.stability)
  pushNum('军备', effects.military)
  pushNum('龙体', effects.sanity)
  pushNum('贪墨率', effects.corruption, true, '%')
  pushNum('辽东防线', effects.frontlines?.liaodong, false, '%')
  pushNum('中原防线', effects.frontlines?.zhongyuan, false, '%')
  if (effects.auditKeys && effects.auditKeys.length > 0) {
    tags.push({ label: '核实迷雾', tone: 'neutral' })
  }
  return tags
}
