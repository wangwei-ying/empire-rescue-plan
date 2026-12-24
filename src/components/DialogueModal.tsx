import { CheckCircle2, Lock, Sparkles } from 'lucide-react'
import { PORTRAIT_MAP } from '../assets/portraits'
import { evaluateCondition } from '../engine/condition'
import { formatVisibleEffectTags } from '../engine/effects'
import { useGameStore } from '../engine/store'

export function DialogueModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const activeDialogue = useGameStore((s) => s.activeDialogue)
  const chooseDialogueOption = useGameStore((s) => s.chooseDialogueOption)
  const closeDialogue = useGameStore((s) => s.closeDialogue)

  if (!pack || !state || !activeDialogue) return null

  const node = pack.nodes.find((n) => n.id === activeDialogue.nodeId)
  if (!node) return null

  const step = node.steps.find((s) => s.stepId === activeDialogue.stepId)
  if (!step) return null

  const speaker = pack.characters.find((c) => c.id === step.speaker)
  const portraitSrc = speaker ? PORTRAIT_MAP[speaker.portraitKey] : undefined
  const isParanoid = state.debuffs.includes('paranoia')
  const outcomeTags = activeDialogue.isFinished
    ? formatVisibleEffectTags(activeDialogue.lastEffects)
    : []

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={node.title}>
      <div className="dialogue-modal">
        <aside className="dialogue-portrait-col">
          <div className="portrait-frame">
            {portraitSrc ? (
              <img src={portraitSrc} alt={speaker?.name ?? '朝臣'} />
            ) : (
              <div style={{ padding: 24, color: '#58483a' }}>{speaker?.name}</div>
            )}
          </div>
          <h3 className="speaker-name">{speaker?.name ?? step.speaker}</h3>
          <div className="speaker-title">{speaker?.title}</div>
          <span className="mood-pill">神态：{step.moodLabel}</span>
          {speaker?.bio && <p className="speaker-bio">{speaker.bio}</p>}
        </aside>

        <section className="dialogue-content-col paper-surface">
          <div>
            <div className="dialogue-location">{node.locationName}</div>
            <h2 className="dialogue-title">{node.title}</h2>
          </div>

          <div className="speech-box">「{step.text}」</div>

          {activeDialogue.isFinished ? (
            <div className="outcome-box">
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: 'var(--jade)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <CheckCircle2 size={15} /> 圣裁已定
              </div>
              <p className="outcome-text">{activeDialogue.lastOutcomeText}</p>
              {outcomeTags.length > 0 && (
                <div className="effect-tags-row">
                  {outcomeTags.map((t, i) => (
                    <span key={i} className={`effect-tag ${t.tone}`}>
                      {t.label}
                    </span>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  id="btn-finish-dialogue"
                  type="button"
                  className="primary-seal-btn"
                  onClick={closeDialogue}
                >
                  退朝返回沙盘
                </button>
              </div>
            </div>
          ) : (
            <div className="choices-stack">
              {step.choices.map((choice) => {
                const unlocked = evaluateCondition(state, choice.condition)
                if (!unlocked && choice.lockedBehavior === 'hide') {
                  return null
                }
                const isIntelChoice =
                  Boolean(choice.condition?.requiredFlags?.length) && unlocked

                return (
                  <button
                    key={choice.id}
                    id={`choice-${choice.id}`}
                    type="button"
                    disabled={!unlocked}
                    className={`choice-card ${!unlocked ? 'locked' : ''} ${isIntelChoice ? 'intel-choice' : ''}`}
                    onClick={() => chooseDialogueOption(choice)}
                  >
                    <div className="choice-top">
                      <span className="choice-text">
                        {isIntelChoice && (
                          <Sparkles
                            size={14}
                            color="#2f6156"
                            style={{ verticalAlign: '-2px', marginRight: 5 }}
                          />
                        )}
                        {choice.text}
                      </span>
                      {choice.toneTag && (
                        <span className="tone-tag">{choice.toneTag}</span>
                      )}
                    </div>

                    {!unlocked && (
                      <div className="locked-hint">
                        <Lock size={12} />
                        <span>{choice.lockedHint ?? '尚未满足前置条件'}</span>
                      </div>
                    )}

                    {unlocked && isParanoid && choice.paranoiaWhisper && (
                      <div className="paranoia-whisper">{choice.paranoiaWhisper}</div>
                    )}
                  </button>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
