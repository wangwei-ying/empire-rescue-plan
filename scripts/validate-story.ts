import { isUnconditional } from '../src/engine/condition'
import { mingChongzhenPack } from '../src/scenarios/ming_chongzhen'

const errors: string[] = []
const warnings: string[] = []

const pack = mingChongzhenPack
const characterIds = new Set(pack.characters.map((c) => c.id))
const triggerIds = new Set(pack.triggers.map((t) => t.id))
const decreeIds = new Set(pack.decrees.map((d) => d.id))

// Collect all produced flags
const producedFlags = new Set<string>(pack.config.initialState.flags)

const collectProduced = (flags?: string[]) => {
  if (!flags) return
  for (const f of flags) producedFlags.add(f)
}

for (const node of pack.nodes) {
  if (node.mandatory && node.apCost > 0) {
    errors.push(
      `[Node ${node.id}] Mandatory node has apCost=${node.apCost} (must be 0 so players are never forced to burn sanity or soft-locked)`,
    )
  }
  const stepIds = new Set(node.steps.map((s) => s.stepId))
  for (const entry of node.entrySteps ?? []) {
    if (!stepIds.has(entry.stepId)) {
      errors.push(`[Node ${node.id}] Invalid entryStep "${entry.stepId}"`)
    }
  }
  if (
    !node.mandatory &&
    (node.type === 'secret' || node.type === 'visit') &&
    node.steps.every((s) => s.choices.length <= 1)
  ) {
    errors.push(
      `[Node ${node.id}] Optional ${node.type} node has only 1 choice per step (no real dilemma)`,
    )
  }
  for (const step of node.steps) {
    if (!characterIds.has(step.speaker)) {
      errors.push(`[Node ${node.id}/${step.stepId}] Unknown speaker "${step.speaker}"`)
    }
    const hasFallback = step.choices.some((c) => isUnconditional(c.condition))
    if (!hasFallback) {
      errors.push(
        `[Node ${node.id}/${step.stepId}] Missing unconditional fallback choice (risk of soft-lock)`,
      )
    }
    for (const choice of step.choices) {
      if (choice.lockedBehavior === 'disable' || choice.lockedHint) {
        errors.push(
          `[Node ${node.id}/${step.stepId}/${choice.id}] Contains spoiler lockedBehavior="disable" or lockedHint`,
        )
      }
      if (choice.nextStep !== 'END' && !stepIds.has(choice.nextStep)) {
        errors.push(
          `[Node ${node.id}/${step.stepId}/${choice.id}] Invalid nextStep "${choice.nextStep}"`,
        )
      }
      collectProduced(choice.effects.addFlags)
      for (const st of choice.effects.scheduleTriggers ?? []) {
        if (!triggerIds.has(st.triggerId)) {
          errors.push(
            `[Node ${node.id}/${choice.id}] Unknown scheduled trigger "${st.triggerId}"`,
          )
        }
      }
    }
  }
}

for (const mem of pack.memorials) {
  for (const opt of Object.values(mem.options)) {
    collectProduced(opt.effects.addFlags)
    for (const st of opt.effects.scheduleTriggers ?? []) {
      if (!triggerIds.has(st.triggerId)) {
        errors.push(`[Memorial ${mem.id}] Unknown scheduled trigger "${st.triggerId}"`)
      }
    }
  }
}

for (const dec of pack.decrees) {
  collectProduced(dec.immediateEffects.addFlags)
  for (const st of dec.immediateEffects.scheduleTriggers ?? []) {
    if (!triggerIds.has(st.triggerId)) {
      errors.push(`[Decree ${dec.id}] Unknown scheduled trigger "${st.triggerId}"`)
    }
  }
}

for (const trig of pack.triggers) {
  collectProduced(trig.effects.addFlags)
}

// Verify all requiredFlags are produced somewhere
const checkRequiredFlags = (source: string, flags?: string[]) => {
  if (!flags) return
  for (const f of flags) {
    if (!producedFlags.has(f)) {
      warnings.push(`[${source}] requiredFlags references unproduced flag "${f}"`)
    }
  }
}

const checkRequiredDecrees = (source: string, ids?: string[]) => {
  if (!ids) return
  for (const id of ids) {
    if (!decreeIds.has(id)) {
      errors.push(`[${source}] References unknown decree "${id}"`)
    }
  }
}

for (const node of pack.nodes) {
  checkRequiredFlags(`Node ${node.id}`, node.condition?.requiredFlags)
  checkRequiredFlags(`Node ${node.id} (excluded)`, node.condition?.excludedFlags)
  checkRequiredDecrees(`Node ${node.id}`, node.condition?.requiredDecrees)
  for (const entry of node.entrySteps ?? []) {
    checkRequiredFlags(`EntryStep ${node.id}/${entry.stepId}`, entry.condition.requiredFlags)
    checkRequiredFlags(`EntryStep ${node.id}/${entry.stepId} (excluded)`, entry.condition.excludedFlags)
  }
  for (const step of node.steps) {
    for (const choice of step.choices) {
      checkRequiredFlags(`Choice ${node.id}/${choice.id}`, choice.condition?.requiredFlags)
      checkRequiredFlags(`Choice ${node.id}/${choice.id} (excluded)`, choice.condition?.excludedFlags)
      checkRequiredDecrees(`Choice ${node.id}/${choice.id}`, choice.condition?.requiredDecrees)
    }
  }
}

for (const mem of pack.memorials) {
  checkRequiredFlags(`Memorial ${mem.id}`, mem.condition?.requiredFlags)
  checkRequiredFlags(`Memorial ${mem.id} (excluded)`, mem.condition?.excludedFlags)
}

for (const article of pack.newspapers) {
  checkRequiredFlags(`Newspaper ${article.id}`, article.condition?.requiredFlags)
  checkRequiredFlags(`Newspaper ${article.id} (excluded)`, article.condition?.excludedFlags)
}

for (const trig of pack.triggers) {
  checkRequiredFlags(`Trigger ${trig.id}`, trig.condition?.requiredFlags)
  checkRequiredFlags(`Trigger ${trig.id} (excluded)`, trig.condition?.excludedFlags)
}

for (const ending of pack.endings) {
  checkRequiredFlags(`Ending ${ending.id}`, ending.condition?.requiredFlags)
  checkRequiredFlags(`Ending ${ending.id} (excluded)`, ending.condition?.excludedFlags)
}

// Ensure every turn 1..maxTurns has at least one article per outlet
for (let t = 1; t <= pack.config.maxTurns; t++) {
  for (const outlet of ['official', 'jiangnan', 'eunuch_intel'] as const) {
    const hasDefault = pack.newspapers.some(
      (a) => a.turn === t && a.outlet === outlet && isUnconditional(a.condition),
    )
    if (!hasDefault) {
      errors.push(`[Turn ${t}] Missing unconditional fallback newspaper for outlet "${outlet}"`)
    }
  }
}

console.log(`=== Story Validation: ${pack.config.title} (${pack.config.id}) ===`)
console.log(
  `Loaded: ${pack.characters.length} characters, ${pack.nodes.length} nodes, ${pack.memorials.length} memorials, ${pack.decrees.length} decrees, ${pack.newspapers.length} articles, ${pack.triggers.length} triggers, ${pack.endings.length} endings.`,
)

if (warnings.length > 0) {
  console.warn('\nWarnings:')
  for (const w of warnings) console.warn('  ⚠', w)
}

if (errors.length > 0) {
  console.error('\nErrors:')
  for (const e of errors) console.error('  ✖', e)
  process.exit(1)
}

console.log('\n✔ All schema, reference, fallback, and flag integrity checks passed!')
