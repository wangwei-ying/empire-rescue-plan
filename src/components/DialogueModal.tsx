import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ChevronDown, ChevronUp, Lock, Sparkles } from 'lucide-react'
import { PORTRAIT_MAP } from '../assets/portraits'
import { evaluateCondition } from '../engine/condition'
import { formatQualitativeImpacts } from '../engine/effects'
import { useGameStore } from '../engine/store'

export function DialogueModal() {
  const pack = useGameStore((s) => s.pack)
  const state = useGameStore((s) => s.state)
  const activeDialogue = useGameStore((s) => s.activeDialogue)
  const chooseDialogueOption = useGameStore((s) => s.chooseDialogueOption)
  const closeDialogue = useGameStore((s) => s.closeDialogue)
  const transcriptEndRef = useRef<HTMLDivElement | null>(null)
  const [showHistoryMobile, setShowHistoryMobile] = useState(false)

  useEffect(() => {
    setShowHistoryMobile(false)
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [activeDialogue?.transcript.length, activeDialogue?.isFinished])

  if (!pack || !state || !activeDialogue) return null

  const node = pack.nodes.find((n) => n.id === activeDialogue.nodeId)
  if (!node) return null

  const step = node.steps.find((s) => s.stepId === activeDialogue.stepId)
  if (!step) return null

  const speaker = pack.characters.find((c) => c.id === step.speaker)
  const portraitSrc = speaker ? PORTRAIT_MAP[speaker.portraitKey] : undefined
  const isParanoid = state.debuffs.includes('paranoia')
  const impactTags = activeDialogue.isFinished
    ? formatQualitativeImpacts(
        activeDialogue.accumulatedEffects,
        state.auditedKeys.includes('budget'),
      )
    : []

  const historyCount = Math.max(0, activeDialogue.transcript.length - 1)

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
          <div className="speaker-meta-wrap">
            <h3 className="speaker-name">{speaker?.name ?? step.speaker}</h3>
            <div className="speaker-title">{speaker?.title}</div>
            <span className="mood-pill">神态：{step.moodLabel}</span>
          </div>
          {speaker?.bio && <p className="speaker-bio">{speaker.bio}</p>}
        </aside>

        <section className="dialogue-content-col paper-surface">
          <div className="dialogue-header-block">
            <div className="dialogue-location">{node.locationName}</div>
            <h2 className="dialogue-title">{node.title}</h2>
          </div>

          {historyCount > 0 && (
            <button
              type="button"
              className="mobile-history-toggle"
              onClick={() => setShowHistoryMobile((v) => !v)}
            >
              {showHistoryMobile ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
              {showHistoryMobile ? '收起前文对答' : `查看前文对答（${historyCount} 条）`}
            </button>
          )}

          {/* Scrollable court transcript (compact on mobile by collapsing older lines) */}
          <div
            className={`transcript-scroll ${showHistoryMobile ? 'mobile-expanded' : ''}`}
            aria-label="朝堂对答实录"
          >
            {activeDialogue.transcript.map((entry, idx) => {
              const isLatest = idx === activeDialogue.transcript.length - 1
              const hiddenOnMobile = !isLatest && !showHistoryMobile
              if (entry.kind === 'player') {
                return (
                  <div
                    key={idx}
                    className={`transcript-entry player ${hiddenOnMobile ? 'mobile-folded' : ''}`}
                  >
                    <div className="transcript-speaker">御前圣言</div>
                    <div className="transcript-text">{entry.text}</div>
                  </div>
                )
              }
              if (entry.kind === 'narration') {
                return (
                  <div
                    key={idx}
                    className={`transcript-entry narration ${hiddenOnMobile ? 'mobile-folded' : ''}`}
                  >
                    <div className="transcript-text">{entry.text}</div>
                  </div>
                )
              }
              return (
                <div
                  key={idx}
                  className={`transcript-entry npc ${isLatest ? 'latest' : ''} ${hiddenOnMobile ? 'mobile-folded' : ''}`}
                >
                  <div className="transcript-speaker">
                    <span>{entry.speakerName}</span>
                    {entry.moodLabel && (
                      <span className="transcript-mood">（{entry.moodLabel}）</span>
                    )}
                  </div>
                  <div className="transcript-text">「{entry.text}」</div>
                </div>
              )
            })}
            <div ref={transcriptEndRef} />
          </div>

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
                <CheckCircle2 size={15} /> 圣裁已定 · 局势变动
              </div>
              {impactTags.length > 0 && (
                <div className="effect-tags-row">
                  {impactTags.map((t, i) => (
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
