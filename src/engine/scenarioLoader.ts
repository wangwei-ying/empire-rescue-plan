import {
  CharacterSchema,
  DecreeSchema,
  DelayedTriggerSchema,
  DialogueNodeSchema,
  EndingRuleSchema,
  MemorialSchema,
  NewspaperArticleSchema,
  ScenarioConfigSchema,
  type GameState,
  type NewspaperArticle,
  type NewspaperOutlet,
  type ScenarioPack,
} from './schema'
import { evaluateCondition } from './condition'
import { deriveDebuffs } from './effects'
import { z } from 'zod'

export function parseScenarioPack(raw: {
  config: unknown
  characters: unknown
  nodes: unknown
  memorials: unknown
  decrees: unknown
  newspapers: unknown
  triggers: unknown
  endings: unknown
}): ScenarioPack {
  return {
    config: ScenarioConfigSchema.parse(raw.config),
    characters: z.array(CharacterSchema).parse(raw.characters),
    nodes: z.array(DialogueNodeSchema).parse(raw.nodes),
    memorials: z.array(MemorialSchema).parse(raw.memorials),
    decrees: z.array(DecreeSchema).parse(raw.decrees),
    newspapers: z.array(NewspaperArticleSchema).parse(raw.newspapers),
    triggers: z.array(DelayedTriggerSchema).parse(raw.triggers),
    endings: z.array(EndingRuleSchema).parse(raw.endings),
  }
}

export function createInitialGameState(pack: ScenarioPack): GameState {
  const init = pack.config.initialState
  return {
    scenarioId: pack.config.id,
    turn: 1,
    maxTurns: pack.config.maxTurns,
    phase: 'newspaper',
    resources: { ...init.resources },
    factions: { ...init.factions },
    corruption: init.corruption,
    frontlines: { ...init.frontlines },
    compass: { ...init.compass },
    auditedKeys: [...init.auditedKeys],
    fogReports: { ...init.fogReports },
    debuffs: deriveDebuffs(init.resources.sanity),
    flags: [...init.flags],
    activeDecrees: [...init.activeDecrees],
    completedNodes: [],
    resolvedMemorials: [],
    resolvedMemorialStamps: {},
    scheduledTriggers: [],
    triggeredIds: [],
    burnCountThisTurn: 0,
    chronicle: [
      {
        turn: 1,
        dateLabel: pack.config.turnDates[0] ?? '第 1 回合',
        category: 'resolution',
        title: `${pack.config.eraName} · 临危受命`,
        summary: pack.config.subtitle,
      },
    ],
  }
}

export function resolveNodeEntryStepId(
  state: GameState,
  node: import('./schema').DialogueNode,
): string {
  if (node.entrySteps) {
    for (const entry of node.entrySteps) {
      if (evaluateCondition(state, entry.condition)) {
        return entry.stepId
      }
    }
  }
  return node.steps[0].stepId
}

export function getTurnNewspapers(
  state: GameState,
  pack: ScenarioPack,
): NewspaperArticle[] {
  const outlets: NewspaperOutlet[] = ['official', 'jiangnan', 'eunuch_intel']
  const result: NewspaperArticle[] = []
  for (const outlet of outlets) {
    const candidates = pack.newspapers
      .filter(
        (a) =>
          a.turn === state.turn &&
          a.outlet === outlet &&
          evaluateCondition(state, a.condition),
      )
      .sort((a, b) => b.priority - a.priority)
    if (candidates[0]) {
      result.push(candidates[0])
    }
  }
  return result
}

export function getAvailableNodesForTurn(state: GameState, pack: ScenarioPack) {
  return pack.nodes.filter(
    (n) => n.turn === state.turn && evaluateCondition(state, n.condition),
  )
}

export function getMemorialsForTurn(state: GameState, pack: ScenarioPack) {
  return pack.memorials.filter(
    (m) => m.turn === state.turn && evaluateCondition(state, m.condition),
  )
}

export function getPendingMandatoryCount(state: GameState, pack: ScenarioPack) {
  const nodes = getAvailableNodesForTurn(state, pack)
  const pendingNodes = nodes.filter(
    (n) => n.mandatory && !state.completedNodes.includes(n.id),
  ).length
  const memorials = getMemorialsForTurn(state, pack)
  const pendingMemorials = memorials.filter(
    (m) => !state.resolvedMemorials.includes(m.id),
  ).length
  return {
    pendingNodes,
    pendingMemorials,
    total: pendingNodes + pendingMemorials,
  }
}
