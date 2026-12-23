import { X } from 'lucide-react'
import { useGameStore } from '../engine/store'

export function DevPanel() {
  const state = useGameStore((s) => s.state)
  const devPanelOpen = useGameStore((s) => s.devPanelOpen)
  const toggleDevPanel = useGameStore((s) => s.toggleDevPanel)
  const devAddResource = useGameStore((s) => s.devAddResource)
  const devRevealAllFog = useGameStore((s) => s.devRevealAllFog)

  if (!state || !devPanelOpen) return null

  return (
    <aside className="dev-drawer" aria-label="开发者调试面板">
      <h4>
        <span>DevTools · 后台暗值检视</span>
        <button
          type="button"
          className="dev-mini-btn"
          onClick={toggleDevPanel}
          aria-label="关闭调试面板"
        >
          <X size={12} />
        </button>
      </h4>

      <div className="dev-btn-row">
        <button type="button" className="dev-mini-btn" onClick={() => devAddResource('budget', 2)}>
          +2 国库
        </button>
        <button type="button" className="dev-mini-btn" onClick={() => devAddResource('authority', 2)}>
          +2 权威
        </button>
        <button type="button" className="dev-mini-btn" onClick={() => devAddResource('actionPoints', 1)}>
          +1 精力
        </button>
        <button type="button" className="dev-mini-btn" onClick={() => devAddResource('sanity', -40)}>
          -40 心神(测多疑)
        </button>
        <button type="button" className="dev-mini-btn" onClick={devRevealAllFog}>
          解除全部迷雾
        </button>
      </div>

      <div>
        <strong>真实国库：</strong>
        {state.resources.budget}（已核实：{state.auditedKeys.join(', ') || '无'}）
      </div>
      <div style={{ marginTop: 4 }}>
        <strong>隐藏派系（0~100）：</strong>
        <div className="dev-code">
          donglin:{state.factions.donglin} | eunuch:{state.factions.eunuch} | military:
          {state.factions.military} | clan:{state.factions.clan}
        </div>
      </div>

      <div style={{ marginTop: 6 }}>
        <strong>Flags ({state.flags.length})：</strong>
        <div className="dev-code">
          {state.flags.length > 0 ? state.flags.join(', ') : '(空)'}
        </div>
      </div>

      <div style={{ marginTop: 6 }}>
        <strong>待引爆暗雷队列 ({state.scheduledTriggers.length})：</strong>
        <div className="dev-code">
          {state.scheduledTriggers.length > 0
            ? state.scheduledTriggers
                .map((t) => `${t.triggerId}@T${t.triggerTurn}`)
                .join(', ')
            : '(无潜伏暗雷)'}
        </div>
      </div>
    </aside>
  )
}
