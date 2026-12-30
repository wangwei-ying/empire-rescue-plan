import { z } from 'zod'

export const FactionIdSchema = z.enum(['donglin', 'eunuch', 'military', 'clan'])
export type FactionId = z.infer<typeof FactionIdSchema>

export const DecreeCategorySchema = z.enum(['economy', 'military', 'court', 'secret'])
export type DecreeCategory = z.infer<typeof DecreeCategorySchema>

export const DebuffIdSchema = z.enum(['paranoia', 'exhausted'])
export type DebuffId = z.infer<typeof DebuffIdSchema>

export const TurnPhaseSchema = z.enum(['newspaper', 'action', 'resolution', 'ending'])
export type TurnPhase = z.infer<typeof TurnPhaseSchema>

export const NewspaperOutletSchema = z.enum(['official', 'jiangnan', 'eunuch_intel'])
export type NewspaperOutlet = z.infer<typeof NewspaperOutletSchema>

export const ResourceKeySchema = z.enum([
  'budget',
  'authority',
  'stability',
  'military',
  'sanity',
])
export type ResourceKey = z.infer<typeof ResourceKeySchema>

export const ConditionSchema = z
  .object({
    requiredFlags: z.array(z.string()).optional(),
    excludedFlags: z.array(z.string()).optional(),
    requiredDecrees: z.array(z.string()).optional(),
    excludedDecrees: z.array(z.string()).optional(),
    requiredAudits: z.array(z.string()).optional(),
    minResources: z.partialRecord(ResourceKeySchema, z.number()).optional(),
    maxResources: z.partialRecord(ResourceKeySchema, z.number()).optional(),
    minFactions: z.partialRecord(FactionIdSchema, z.number()).optional(),
    maxFactions: z.partialRecord(FactionIdSchema, z.number()).optional(),
    minFrontlines: z
      .object({
        liaodong: z.number().optional(),
        zhongyuan: z.number().optional(),
      })
      .optional(),
    maxFrontlines: z
      .object({
        liaodong: z.number().optional(),
        zhongyuan: z.number().optional(),
      })
      .optional(),
  })
  .strict()
export type Condition = z.infer<typeof ConditionSchema>

export const EffectPayloadSchema = z.object({
  budget: z.number().optional(),
  authority: z.number().optional(),
  stability: z.number().optional(),
  military: z.number().optional(),
  sanity: z.number().optional(),
  corruption: z.number().optional(),
  frontlines: z
    .object({
      liaodong: z.number().optional(),
      zhongyuan: z.number().optional(),
    })
    .optional(),
  factions: z.partialRecord(FactionIdSchema, z.number()).optional(),
  compass: z
    .object({
      central: z.number().optional(),
      pragmatic: z.number().optional(),
    })
    .optional(),
  addFlags: z.array(z.string()).optional(),
  removeFlags: z.array(z.string()).optional(),
  auditKeys: z.array(z.string()).optional(),
  scheduleTriggers: z
    .array(
      z.object({
        triggerId: z.string(),
        delayTurns: z.number().int().min(1).max(6),
      }),
    )
    .optional(),
})
export type EffectPayload = z.infer<typeof EffectPayloadSchema>

export const CharacterSchema = z.object({
  id: z.string(),
  name: z.string(),
  title: z.string(),
  faction: FactionIdSchema.or(z.literal('civilian')),
  portraitKey: z.string(),
  bio: z.string(),
})
export type Character = z.infer<typeof CharacterSchema>

export const DialogueChoiceSchema = z.object({
  id: z.string(),
  text: z.string(),
  toneTag: z.string().optional(),
  condition: ConditionSchema.optional(),
  lockedBehavior: z.enum(['hide', 'disable']).default('hide'),
  lockedHint: z.string().optional(),
  paranoiaWhisper: z.string().optional(),
  effects: EffectPayloadSchema.default({}),
  outcomeText: z.string().optional(),
  nextStep: z.string(), // stepId or "END"
})
export type DialogueChoice = z.infer<typeof DialogueChoiceSchema>

export const DialogueStepSchema = z.object({
  stepId: z.string(),
  speaker: z.string(),
  mood: z.string(),
  moodLabel: z.string(),
  text: z.string(),
  choices: z.array(DialogueChoiceSchema).min(1),
})
export type DialogueStep = z.infer<typeof DialogueStepSchema>

export const DialogueNodeSchema = z.object({
  id: z.string(),
  turn: z.number().int().min(1),
  type: z.enum(['dialogue', 'secret', 'military', 'visit']),
  mandatory: z.boolean(),
  apCost: z.number().int().min(0).max(2).default(1),
  mapPos: z.object({ x: z.number(), y: z.number() }),
  locationName: z.string(),
  title: z.string(),
  summary: z.string(),
  condition: ConditionSchema.optional(),
  entrySteps: z
    .array(
      z.object({
        stepId: z.string(),
        condition: ConditionSchema,
      }),
    )
    .optional(),
  steps: z.array(DialogueStepSchema).min(1),
})
export type DialogueNode = z.infer<typeof DialogueNodeSchema>

export const MemorialOptionSchema = z.object({
  label: z.string(),
  stampText: z.string(),
  effects: EffectPayloadSchema,
  resultSummary: z.string(),
})
export type MemorialOption = z.infer<typeof MemorialOptionSchema>

export const MemorialSchema = z.object({
  id: z.string(),
  turn: z.number().int().min(1),
  title: z.string(),
  sender: z.string(),
  senderTitle: z.string(),
  faction: FactionIdSchema,
  urgency: z.enum(['urgent', 'normal']),
  condition: ConditionSchema.optional(),
  content: z.string(),
  options: z.object({
    approve: MemorialOptionSchema,
    reject: MemorialOptionSchema,
    table: MemorialOptionSchema,
  }),
})
export type Memorial = z.infer<typeof MemorialSchema>

export const DecreeSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: DecreeCategorySchema,
  cost: z.object({
    authority: z.number().int().min(0).default(0),
    budget: z.number().int().min(0).default(0),
  }),
  condition: ConditionSchema.optional(),
  immediateEffects: EffectPayloadSchema.default({}),
  perTurnEffects: z
    .object({
      budget: z.number().optional(),
      authority: z.number().optional(),
      stability: z.number().optional(),
      military: z.number().optional(),
      liaodong: z.number().optional(),
      zhongyuan: z.number().optional(),
    })
    .default({}),
  backlashWarning: z.string(),
  desc: z.string(),
})
export type Decree = z.infer<typeof DecreeSchema>

export const NewspaperArticleSchema = z.object({
  id: z.string(),
  turn: z.number().int().min(1),
  outlet: NewspaperOutletSchema,
  outletName: z.string(),
  stanceLabel: z.string(),
  priority: z.number().int().default(0),
  condition: ConditionSchema.optional(),
  headline: z.string(),
  subhead: z.string(),
  body: z.string(),
  marginalNote: z.string().optional(),
})
export type NewspaperArticle = z.infer<typeof NewspaperArticleSchema>

export const DelayedTriggerSchema = z.object({
  id: z.string(),
  title: z.string(),
  category: z.enum(['crisis', 'boon', 'backlash', 'frontline']),
  condition: ConditionSchema.optional(),
  narrative: z.string(),
  effects: EffectPayloadSchema,
})
export type DelayedTrigger = z.infer<typeof DelayedTriggerSchema>

export const EndingRuleSchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  tier: z.enum(['triumph', 'survival', 'tragedy']),
  triggerOnRedLine: z.boolean().default(false),
  priority: z.number().int(),
  condition: ConditionSchema.optional(),
  epilogue: z.string(),
})
export type EndingRule = z.infer<typeof EndingRuleSchema>

export const FogReportSchema = z.object({
  reportedDisplay: z.string(),
  source: z.string(),
  discrepancyHint: z.string(),
})
export type FogReport = z.infer<typeof FogReportSchema>

export const ScenarioConfigSchema = z.object({
  id: z.string(),
  title: z.string(),
  emperorName: z.string(),
  eraName: z.string(),
  subtitle: z.string(),
  maxTurns: z.number().int().min(1),
  turnDates: z.array(z.string()),
  turnTitles: z.array(z.string()),
  baseTaxIncome: z.number().int().default(2),
  baseUpkeepCost: z.number().int().default(2),
  initialState: z.object({
    resources: z.object({
      budget: z.number(),
      authority: z.number(),
      stability: z.number(),
      military: z.number(),
      sanity: z.number(),
      actionPoints: z.number(),
      maxActionPoints: z.number(),
    }),
    factions: z.record(FactionIdSchema, z.number()),
    corruption: z.number(),
    frontlines: z.object({
      liaodong: z.number(),
      zhongyuan: z.number(),
    }),
    compass: z.object({
      central: z.number(),
      pragmatic: z.number(),
    }),
    auditedKeys: z.array(z.string()),
    fogReports: z.record(z.string(), FogReportSchema),
    flags: z.array(z.string()),
    activeDecrees: z.array(z.string()),
  }),
})
export type ScenarioConfig = z.infer<typeof ScenarioConfigSchema>

export interface ScenarioPack {
  config: ScenarioConfig
  characters: Character[]
  nodes: DialogueNode[]
  memorials: Memorial[]
  decrees: Decree[]
  newspapers: NewspaperArticle[]
  triggers: DelayedTrigger[]
  endings: EndingRule[]
}

export interface ChronicleEntry {
  turn: number
  dateLabel: string
  category: 'dialogue' | 'memorial' | 'decree' | 'trigger' | 'burn' | 'resolution'
  title: string
  summary: string
}

export interface ScheduledTrigger {
  triggerId: string
  triggerTurn: number
}

export interface TriggeredEventLog {
  id: string
  title: string
  category: DelayedTrigger['category']
  narrative: string
  effects: EffectPayload
}

export interface TurnResolutionReport {
  resolvedTurn: number
  dateLabel: string
  grossIncome: number
  corruptionRate: number
  corruptionLoss: number
  upkeepCost: number
  netBudgetDelta: number
  decreeLineItems: Array<{ name: string; summary: string }>
  frontlineChanges: {
    liaodongDelta: number
    zhongyuanDelta: number
    liaodongReason: string
    zhongyuanReason: string
  }
  triggeredEvents: TriggeredEventLog[]
  endingTriggered?: string
}

export interface GameState {
  scenarioId: string
  turn: number
  maxTurns: number
  phase: TurnPhase
  resources: {
    budget: number
    authority: number
    stability: number
    military: number
    sanity: number
    actionPoints: number
    maxActionPoints: number
  }
  factions: Record<FactionId, number>
  corruption: number
  frontlines: {
    liaodong: number
    zhongyuan: number
  }
  compass: {
    central: number
    pragmatic: number
  }
  auditedKeys: string[]
  fogReports: Record<string, FogReport>
  debuffs: DebuffId[]
  flags: string[]
  activeDecrees: string[]
  completedNodes: string[]
  resolvedMemorials: string[]
  resolvedMemorialStamps: Record<string, string>
  scheduledTriggers: ScheduledTrigger[]
  triggeredIds: string[]
  burnCountThisTurn: number
  chronicle: ChronicleEntry[]
  lastResolution?: TurnResolutionReport
  endingId?: string
}

export const RESOURCE_BOUNDS = {
  budget: { min: -10, max: 15 },
  authority: { min: 0, max: 10 },
  stability: { min: 0, max: 10 },
  military: { min: 0, max: 10 },
  sanity: { min: 0, max: 100 },
  corruption: { min: 0, max: 60 },
  faction: { min: 0, max: 100 },
  frontline: { min: 0, max: 100 },
  compass: { min: -10, max: 10 },
} as const
