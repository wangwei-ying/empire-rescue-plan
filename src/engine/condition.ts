import type { Condition, FactionId, GameState, ResourceKey } from './schema'

export function evaluateCondition(
  state: GameState,
  condition?: Condition,
): boolean {
  if (!condition) return true

  if (condition.requiredFlags) {
    for (const flag of condition.requiredFlags) {
      if (!state.flags.includes(flag)) return false
    }
  }

  if (condition.excludedFlags) {
    for (const flag of condition.excludedFlags) {
      if (state.flags.includes(flag)) return false
    }
  }

  if (condition.requiredDecrees) {
    for (const decreeId of condition.requiredDecrees) {
      if (!state.activeDecrees.includes(decreeId)) return false
    }
  }

  if (condition.excludedDecrees) {
    for (const decreeId of condition.excludedDecrees) {
      if (state.activeDecrees.includes(decreeId)) return false
    }
  }

  if (condition.requiredAudits) {
    for (const key of condition.requiredAudits) {
      if (!state.auditedKeys.includes(key)) return false
    }
  }

  if (condition.minResources) {
    for (const [k, minVal] of Object.entries(condition.minResources)) {
      if (minVal === undefined) continue
      const key = k as ResourceKey
      if (state.resources[key] < minVal) return false
    }
  }

  if (condition.maxResources) {
    for (const [k, maxVal] of Object.entries(condition.maxResources)) {
      if (maxVal === undefined) continue
      const key = k as ResourceKey
      if (state.resources[key] > maxVal) return false
    }
  }

  if (condition.minFactions) {
    for (const [k, minVal] of Object.entries(condition.minFactions)) {
      if (minVal === undefined) continue
      const key = k as FactionId
      if (state.factions[key] < minVal) return false
    }
  }

  if (condition.maxFactions) {
    for (const [k, maxVal] of Object.entries(condition.maxFactions)) {
      if (maxVal === undefined) continue
      const key = k as FactionId
      if (state.factions[key] > maxVal) return false
    }
  }

  if (condition.minFrontlines) {
    if (
      condition.minFrontlines.liaodong !== undefined &&
      state.frontlines.liaodong < condition.minFrontlines.liaodong
    ) {
      return false
    }
    if (
      condition.minFrontlines.zhongyuan !== undefined &&
      state.frontlines.zhongyuan < condition.minFrontlines.zhongyuan
    ) {
      return false
    }
  }

  if (condition.maxFrontlines) {
    if (
      condition.maxFrontlines.liaodong !== undefined &&
      state.frontlines.liaodong > condition.maxFrontlines.liaodong
    ) {
      return false
    }
    if (
      condition.maxFrontlines.zhongyuan !== undefined &&
      state.frontlines.zhongyuan > condition.maxFrontlines.zhongyuan
    ) {
      return false
    }
  }

  return true
}

export function isUnconditional(condition?: Condition): boolean {
  if (!condition) return true
  return (
    (!condition.requiredFlags || condition.requiredFlags.length === 0) &&
    (!condition.excludedFlags || condition.excludedFlags.length === 0) &&
    (!condition.requiredDecrees || condition.requiredDecrees.length === 0) &&
    (!condition.excludedDecrees || condition.excludedDecrees.length === 0) &&
    (!condition.requiredAudits || condition.requiredAudits.length === 0) &&
    (!condition.minResources || Object.keys(condition.minResources).length === 0) &&
    (!condition.maxResources || Object.keys(condition.maxResources).length === 0) &&
    (!condition.minFactions || Object.keys(condition.minFactions).length === 0) &&
    (!condition.maxFactions || Object.keys(condition.maxFactions).length === 0) &&
    !condition.minFrontlines &&
    !condition.maxFrontlines
  )
}
