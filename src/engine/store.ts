import { create } from 'zustand'
import { evaluateCondition } from './condition'
import { applyEffects, clamp, deriveDebuffs } from './effects'
import {
  createInitialGameState,
  getPendingMandatoryCount,
  resolveNodeEntryStepId,
} from './scenarioLoader'
import {
  RESOURCE_BOUNDS,
  type DialogueChoice,
  type EffectPayload,
  type GameState,
  type ScenarioPack,
} from './schema'
import {
  playBurn,
  playGong,
  playGuqinNote,
  playPageFlip,
  playStamp,
  setSoundEnabled,
} from './sound'
import { resolveTurn } from './turnResolver'

const STORAGE_KEY = 'empire-rescue-plan:save:v6'

export interface TranscriptEntry {
  kind: 'npc' | 'player' | 'narration'
  speakerId?: string
  speakerName?: string
  moodLabel?: string
  text: string
}

export interface ActiveDialogue {
  nodeId: string
  stepId: string
  transcript: TranscriptEntry[]
  lastOutcomeText?: string
  accumulatedEffects: EffectPayload
  isFinished?: boolean
}

export interface ToastNotice {
  id: number
  title: string
  detail?: string
  tone: 'info' | 'warning' | 'crimson' | 'success'
}

interface GameStore {
  pack: ScenarioPack | null
  state: GameState | null
  showTitleScreen: boolean
  hasSavedProgress: boolean
  activeDialogue: ActiveDialogue | null
  activeMemorialId: string | null
  newspaperOpen: boolean
  chronicleOpen: boolean
  dossierOpen: boolean
  devPanelOpen: boolean
  soundEnabled: boolean
  toast: ToastNotice | null

  initScenario: (pack: ScenarioPack) => void
  enterGame: () => void
  startFreshCampaign: () => void
  returnToTitle: () => void
  resetGame: () => void
  openNewspaper: () => void
  closeNewspaper: () => void
  openChronicle: () => void
  closeChronicle: () => void
  openDossier: () => void
  closeDossier: () => void
  toggleDevPanel: () => void
  toggleSound: () => void
  clearToast: () => void

  startDialogueNode: (nodeId: string) => void
  chooseDialogueOption: (choice: DialogueChoice) => void
  closeDialogue: () => void

  openMemorial: (memorialId: string) => void
  closeMemorial: () => void
  resolveMemorial: (
    memorialId: string,
    disposition: 'approve' | 'reject' | 'table',
  ) => void

  enactDecree: (decreeId: string) => void
  burnSanityForAP: () => void
  endTurn: () => void
  continueFromResolution: () => void

  devAddResource: (
    key: 'budget' | 'authority' | 'stability' | 'military' | 'sanity' | 'actionPoints',
    delta: number,
  ) => void
  devRevealAllFog: () => void
}

let toastCounter = 1

function mergeEffects(base: EffectPayload, add?: EffectPayload): EffectPayload {
  if (!add) return base
  const sum = (a?: number, b?: number) => {
    const val = (a ?? 0) + (b ?? 0)
    return val === 0 ? undefined : val
  }
  const mergedAudit = Array.from(
    new Set([...(base.auditKeys ?? []), ...(add.auditKeys ?? [])]),
  )
  const mergedFlags = Array.from(
    new Set([...(base.addFlags ?? []), ...(add.addFlags ?? [])]),
  )
  return {
    budget: sum(base.budget, add.budget),
    authority: sum(base.authority, add.authority),
    stability: sum(base.stability, add.stability),
    military: sum(base.military, add.military),
    sanity: sum(base.sanity, add.sanity),
    corruption: sum(base.corruption, add.corruption),
    frontlines: {
      liaodong: sum(base.frontlines?.liaodong, add.frontlines?.liaodong),
      zhongyuan: sum(base.frontlines?.zhongyuan, add.frontlines?.zhongyuan),
    },
    auditKeys: mergedAudit.length > 0 ? mergedAudit : undefined,
    addFlags: mergedFlags.length > 0 ? mergedFlags : undefined,
  }
}

function saveToStorage(state: GameState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore storage restrictions
  }
}

function loadFromStorage(scenarioId: string, expectedMaxTurns: number): GameState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as GameState
    if (
      parsed &&
      parsed.scenarioId === scenarioId &&
      typeof parsed.turn === 'number' &&
      parsed.maxTurns === expectedMaxTurns &&
      parsed.resolvedMemorialStamps
    ) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export const useGameStore = create<GameStore>((set, get) => ({
  pack: null,
  state: null,
  showTitleScreen: true,
  hasSavedProgress: false,
  activeDialogue: null,
  activeMemorialId: null,
  newspaperOpen: true,
  chronicleOpen: false,
  dossierOpen: false,
  devPanelOpen: false,
  soundEnabled: true,
  toast: null,

  initScenario: (pack) => {
    const saved = loadFromStorage(pack.config.id, pack.config.maxTurns)
    const initial = saved ?? createInitialGameState(pack)
    const hasProgress = Boolean(
      saved && (saved.turn > 1 || saved.completedNodes.length > 0 || saved.resolvedMemorials.length > 0),
    )
    set({
      pack,
      state: initial,
      showTitleScreen: true,
      hasSavedProgress: hasProgress,
      activeDialogue: null,
      activeMemorialId: null,
      newspaperOpen: initial.phase === 'newspaper',
    })
  },

  enterGame: () => {
    playPageFlip()
    set({ showTitleScreen: false })
  },

  startFreshCampaign: () => {
    const { pack } = get()
    if (!pack) return
    playGong()
    const fresh = createInitialGameState(pack)
    saveToStorage(fresh)
    set({
      state: fresh,
      showTitleScreen: false,
      hasSavedProgress: false,
      activeDialogue: null,
      activeMemorialId: null,
      newspaperOpen: true,
      chronicleOpen: false,
      dossierOpen: false,
      toast: null,
    })
  },

  returnToTitle: () => {
    const { state } = get()
    const hasProgress = Boolean(
      state && (state.turn > 1 || state.completedNodes.length > 0 || state.resolvedMemorials.length > 0),
    )
    set({
      showTitleScreen: true,
      hasSavedProgress: hasProgress,
      activeDialogue: null,
      activeMemorialId: null,
      dossierOpen: false,
      chronicleOpen: false,
    })
  },

  resetGame: () => {
    const { pack } = get()
    if (!pack) return
    playGong()
    const fresh = createInitialGameState(pack)
    saveToStorage(fresh)
    set({
      state: fresh,
      hasSavedProgress: false,
      activeDialogue: null,
      activeMemorialId: null,
      newspaperOpen: true,
      chronicleOpen: false,
      dossierOpen: false,
      toast: {
        id: ++toastCounter,
        title: '重开十二季大明战役',
        detail: '崇祯十三年秋，洛阳危局与松锦烽烟尽在眼前。',
        tone: 'info',
      },
    })
  },

  openNewspaper: () => {
    playPageFlip()
    set({ newspaperOpen: true })
  },
  closeNewspaper: () => {
    const { state } = get()
    if (!state) return
    playPageFlip()
    const nextState: GameState =
      state.phase === 'newspaper' ? { ...state, phase: 'action' } : state
    saveToStorage(nextState)
    set({ state: nextState, newspaperOpen: false })
  },

  openChronicle: () => {
    playPageFlip()
    set({ chronicleOpen: true })
  },
  closeChronicle: () => set({ chronicleOpen: false }),

  openDossier: () => {
    playPageFlip()
    set({ dossierOpen: true })
  },
  closeDossier: () => set({ dossierOpen: false }),

  toggleDevPanel: () => set((s) => ({ devPanelOpen: !s.devPanelOpen })),
  toggleSound: () =>
    set((s) => {
      const next = !s.soundEnabled
      setSoundEnabled(next)
      if (next) playGuqinNote(329.63)
      return { soundEnabled: next }
    }),
  clearToast: () => set({ toast: null }),

  startDialogueNode: (nodeId) => {
    const { pack, state } = get()
    if (!pack || !state) return
    if (state.completedNodes.includes(nodeId)) return
    const node = pack.nodes.find((n) => n.id === nodeId)
    if (!node) return

    if (state.resources.actionPoints < node.apCost) {
      set({
        toast: {
          id: ++toastCounter,
          title: '额外精力不足',
          detail:
            '本回合额外精力已用完。必议朝政与奏折无需精力；若想追加探索此选做节点，可自愿点击顶部「燃命+1」。',
          tone: 'warning',
        },
      })
      return
    }

    playPageFlip()
    const entryStepId = resolveNodeEntryStepId(state, node)
    const firstStep =
      node.steps.find((s) => s.stepId === entryStepId) ?? node.steps[0]
    const speaker = pack.characters.find((c) => c.id === firstStep.speaker)

    const nextState: GameState = {
      ...state,
      resources: {
        ...state.resources,
        actionPoints: state.resources.actionPoints - node.apCost,
      },
    }
    saveToStorage(nextState)
    set({
      state: nextState,
      hasSavedProgress: true,
      activeDialogue: {
        nodeId: node.id,
        stepId: firstStep.stepId,
        transcript: [
          {
            kind: 'npc',
            speakerId: firstStep.speaker,
            speakerName: speaker?.name ?? firstStep.speaker,
            moodLabel: firstStep.moodLabel,
            text: firstStep.text,
          },
        ],
        accumulatedEffects: {},
      },
    })
  },

  chooseDialogueOption: (choice) => {
    const { pack, state, activeDialogue } = get()
    if (!pack || !state || !activeDialogue) return
    if (!evaluateCondition(state, choice.condition)) return

    const node = pack.nodes.find((n) => n.id === activeDialogue.nodeId)
    if (!node) return

    let nextState = applyEffects(state, choice.effects)
    const accumulatedEffects = mergeEffects(
      activeDialogue.accumulatedEffects,
      choice.effects,
    )
    const dateLabel =
      pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

    const nextTranscript: TranscriptEntry[] = [
      ...activeDialogue.transcript,
      {
        kind: 'player',
        speakerName: '朕（圣裁）',
        text: choice.text,
      },
    ]

    const isEndingNode = choice.nextStep === 'END'
    if (isEndingNode) {
      playStamp()
      if (choice.outcomeText) {
        nextTranscript.push({
          kind: 'narration',
          text: choice.outcomeText,
        })
      }
      nextState = {
        ...nextState,
        completedNodes: [...nextState.completedNodes, node.id],
        chronicle: [
          ...nextState.chronicle,
          {
            turn: state.turn,
            dateLabel,
            category: 'dialogue',
            title: node.title,
            summary: `陛下裁决：${choice.text}${choice.outcomeText ? ` — ${choice.outcomeText}` : ''}`,
          },
        ],
      }
      saveToStorage(nextState)

      if (!choice.outcomeText) {
        set({ state: nextState, activeDialogue: null })
      } else {
        set({
          state: nextState,
          activeDialogue: {
            ...activeDialogue,
            transcript: nextTranscript,
            lastOutcomeText: choice.outcomeText,
            accumulatedEffects,
            isFinished: true,
          },
        })
      }
      return
    }

    playPageFlip()
    if (choice.outcomeText) {
      nextTranscript.push({
        kind: 'narration',
        text: choice.outcomeText,
      })
    }
    const nextStepObj = node.steps.find((s) => s.stepId === choice.nextStep)
    if (nextStepObj) {
      const nextSpeaker = pack.characters.find((c) => c.id === nextStepObj.speaker)
      nextTranscript.push({
        kind: 'npc',
        speakerId: nextStepObj.speaker,
        speakerName: nextSpeaker?.name ?? nextStepObj.speaker,
        moodLabel: nextStepObj.moodLabel,
        text: nextStepObj.text,
      })
    }

    saveToStorage(nextState)
    set({
      state: nextState,
      activeDialogue: {
        nodeId: node.id,
        stepId: choice.nextStep,
        transcript: nextTranscript,
        accumulatedEffects,
        isFinished: false,
      },
    })
  },

  closeDialogue: () => set({ activeDialogue: null }),

  openMemorial: (memorialId) => {
    playPageFlip()
    set({ activeMemorialId: memorialId })
  },
  closeMemorial: () => set({ activeMemorialId: null }),

  resolveMemorial: (memorialId, disposition) => {
    const { pack, state } = get()
    if (!pack || !state) return
    if (state.resolvedMemorials.includes(memorialId)) return

    const memorial = pack.memorials.find((m) => m.id === memorialId)
    if (!memorial) return

    playStamp()
    const opt = memorial.options[disposition]
    const dateLabel =
      pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

    let nextState = applyEffects(state, opt.effects)
    nextState = {
      ...nextState,
      resolvedMemorials: [...nextState.resolvedMemorials, memorial.id],
      resolvedMemorialStamps: {
        ...nextState.resolvedMemorialStamps,
        [memorial.id]: opt.stampText,
      },
      chronicle: [
        ...nextState.chronicle,
        {
          turn: state.turn,
          dateLabel,
          category: 'memorial',
          title: `朱批《${memorial.title}》`,
          summary: `【${opt.stampText}】${opt.resultSummary}`,
        },
      ],
    }

    saveToStorage(nextState)
    set({
      state: nextState,
      hasSavedProgress: true,
      activeMemorialId: null,
      toast: {
        id: ++toastCounter,
        title: `已朱批：${opt.stampText}`,
        detail: opt.resultSummary,
        tone: disposition === 'approve' ? 'crimson' : 'info',
      },
    })
  },

  enactDecree: (decreeId) => {
    const { pack, state } = get()
    if (!pack || !state) return
    if (state.activeDecrees.includes(decreeId)) return

    const decree = pack.decrees.find((d) => d.id === decreeId)
    if (!decree) return

    if (!evaluateCondition(state, decree.condition)) {
      set({
        toast: {
          id: ++toastCounter,
          title: '尚不满足颁诏条件',
          detail: '需先满足对应前置政局或情报条件。',
          tone: 'warning',
        },
      })
      return
    }

    if (state.resources.authority < decree.cost.authority) {
      set({
        toast: {
          id: ++toastCounter,
          title: '皇家权威不足',
          detail: `颁布《${decree.name}》需权威 ${decree.cost.authority} 点。`,
          tone: 'warning',
        },
      })
      return
    }

    if (decree.cost.budget > 0 && state.resources.budget - decree.cost.budget < -6) {
      set({
        toast: {
          id: ++toastCounter,
          title: '国库难以支撑',
          detail: '此诏将令太仓彻底跌穿兵变红线，户部不敢奉诏。',
          tone: 'warning',
        },
      })
      return
    }

    playStamp()
    const dateLabel =
      pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

    let nextState = applyEffects(state, {
      authority: -decree.cost.authority,
      budget: -decree.cost.budget,
    })
    nextState = applyEffects(nextState, decree.immediateEffects)
    nextState = {
      ...nextState,
      activeDecrees: [...nextState.activeDecrees, decree.id],
      chronicle: [
        ...nextState.chronicle,
        {
          turn: state.turn,
          dateLabel,
          category: 'decree',
          title: `颁布《${decree.name}》`,
          summary: decree.desc,
        },
      ],
    }

    saveToStorage(nextState)
    set({
      state: nextState,
      hasSavedProgress: true,
      toast: {
        id: ++toastCounter,
        title: `圣旨已下：《${decree.name}》`,
        detail: decree.backlashWarning,
        tone: 'crimson',
      },
    })
  },

  burnSanityForAP: () => {
    const { pack, state } = get()
    if (!pack || !state) return

    if (state.burnCountThisTurn >= 2) {
      set({
        toast: {
          id: ++toastCounter,
          title: '龙体难以为继',
          detail: '本回合已两度透支心神，太医院跪请陛下保重龙体。',
          tone: 'warning',
        },
      })
      return
    }

    if (state.resources.sanity <= 20) {
      set({
        toast: {
          id: ++toastCounter,
          title: '心神濒临崩溃',
          detail: '龙体已油尽灯枯，无法再强行批阅。',
          tone: 'warning',
        },
      })
      return
    }

    playBurn()
    const nextSanity = clamp(
      state.resources.sanity - 20,
      RESOURCE_BOUNDS.sanity.min,
      RESOURCE_BOUNDS.sanity.max,
    )
    const dateLabel =
      pack.config.turnDates[state.turn - 1] ?? `第 ${state.turn} 回合`

    const nextState: GameState = {
      ...state,
      burnCountThisTurn: state.burnCountThisTurn + 1,
      resources: {
        ...state.resources,
        sanity: nextSanity,
        actionPoints: state.resources.actionPoints + 1,
      },
      debuffs: deriveDebuffs(nextSanity),
      chronicle: [
        ...state.chronicle,
        {
          turn: state.turn,
          dateLabel,
          category: 'burn',
          title: '秉烛燃命 · 透支龙体',
          summary: `陛下彻夜不眠，透支心神以强行追加一次额外朝政密查（当前心神 ${nextSanity}）。`,
        },
      ],
    }

    saveToStorage(nextState)
    set({
      state: nextState,
      toast: {
        id: ++toastCounter,
        title: '燃命批阅 +1 额外精力',
        detail:
          nextSanity <= 40
            ? '龙体剧损，触发【圣心多疑】状态：朝臣之言愈发难辨真假……'
            : '彻夜秉烛，额外获得 1 点本回合选做探索精力。',
        tone: nextSanity <= 40 ? 'crimson' : 'warning',
      },
    })
  },

  endTurn: () => {
    const { pack, state } = get()
    if (!pack || !state) return

    const pending = getPendingMandatoryCount(state, pack)
    if (pending.total > 0) {
      set({
        toast: {
          id: ++toastCounter,
          title: '尚有要务未决',
          detail: `本回合仍有 ${pending.pendingNodes} 件必议朝政、${pending.pendingMemorials} 份紧急奏折未批阅。`,
          tone: 'warning',
        },
      })
      return
    }

    playGong()
    const resolved = resolveTurn(state, pack)
    saveToStorage(resolved)
    set({
      state: resolved,
      activeDialogue: null,
      activeMemorialId: null,
      toast: null,
    })
  },

  continueFromResolution: () => {
    const { state } = get()
    if (!state) return

    if (state.endingId) {
      playGong()
      const ended: GameState = {
        ...state,
        phase: 'ending',
      }
      saveToStorage(ended)
      set({ state: ended, toast: null })
      return
    }

    playPageFlip()
    const nextTurnState: GameState = {
      ...state,
      turn: state.turn + 1,
      phase: 'newspaper',
      burnCountThisTurn: 0,
      resources: {
        ...state.resources,
        actionPoints: state.resources.maxActionPoints,
      },
    }
    saveToStorage(nextTurnState)
    set({
      state: nextTurnState,
      newspaperOpen: true,
      toast: null,
    })
  },

  devAddResource: (key, delta) => {
    const { state } = get()
    if (!state) return
    const nextResources = { ...state.resources }
    if (key === 'actionPoints') {
      nextResources.actionPoints = Math.max(0, nextResources.actionPoints + delta)
    } else {
      const b = RESOURCE_BOUNDS[key]
      nextResources[key] = clamp(nextResources[key] + delta, b.min, b.max)
    }
    const nextState: GameState = {
      ...state,
      resources: nextResources,
      debuffs: deriveDebuffs(nextResources.sanity),
    }
    saveToStorage(nextState)
    set({ state: nextState })
  },

  devRevealAllFog: () => {
    const { state } = get()
    if (!state) return
    const nextState: GameState = {
      ...state,
      auditedKeys: Array.from(
        new Set([
          ...state.auditedKeys,
          'budget',
          'henan_famine',
          'liaodong_troops',
          'capital_plague',
          'shanxi_loyalty',
        ]),
      ),
    }
    saveToStorage(nextState)
    set({ state: nextState })
  },
}))
