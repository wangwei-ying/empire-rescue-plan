import type { FactionId, GameState } from './schema'

export interface FactionAttitude {
  label: string
  tone: 'hostile' | 'cold' | 'neutral' | 'warm' | 'loyal'
  hint: string
}

export const FACTION_NAMES: Record<FactionId, { name: string; role: string }> = {
  donglin: { name: '东林文官', role: '江南财赋 · 朝堂清议' },
  eunuch: { name: '内廷厂卫', role: '东厂秘报 · 抄家缉事' },
  military: { name: '边镇武将', role: '关宁铁骑 · 秦晋剿匪' },
  clan: { name: '皇室宗亲', role: '内帑捐输 · 京师勋戚' },
}

export function getFactionAttitude(score: number): FactionAttitude {
  if (score < 20) {
    return {
      label: '怨望谋逆',
      tone: 'hostile',
      hint: '暗流涌动，随时可能抗命或勾结外敌',
    }
  }
  if (score < 40) {
    return {
      label: '离心离德',
      tone: 'cold',
      hint: '阳奉阴违，政令推行阻力重重',
    }
  }
  if (score < 60) {
    return {
      label: '持重观望',
      tone: 'neutral',
      hint: '两面下注，视局势与赏罚摇摆',
    }
  }
  if (score < 80) {
    return {
      label: '恭顺听命',
      tone: 'warm',
      hint: '尚愿效力，但仍看重自身利益',
    }
  }
  return {
    label: '誓死拥戴',
    tone: 'loyal',
    hint: '鼎力支持皇权，可托付非常之任',
  }
}

export interface DisplayedBudget {
  isAudited: boolean
  displayValue: string
  trueValue: number
  sourceLabel: string
  tooltip: string
  isDanger: boolean
}

export function getDisplayedBudget(state: GameState): DisplayedBudget {
  const isAudited = state.auditedKeys.includes('budget')
  const trueVal = state.resources.budget
  if (isAudited) {
    const sign = trueVal > 0 ? '+' : ''
    return {
      isAudited: true,
      displayValue: `${sign}${trueVal}`,
      trueValue: trueVal,
      sourceLabel: '已核实',
      tooltip: `太仓实存已核实（真实值 ${sign}${trueVal}，跌破 -5 将触发全国兵变）`,
      isDanger: trueVal <= -3,
    }
  }

  const report = state.fogReports.budget
  return {
    isAudited: false,
    displayValue: report ? report.reportedDisplay : '未核实',
    trueValue: trueVal,
    sourceLabel: report ? report.source : '待核实',
    tooltip: report
      ? `${report.source}：${report.discrepancyHint}`
      : '尚未经东厂或清查诏书核实，账目恐有水分',
    isDanger: false,
  }
}

export function getSanityLabel(sanity: number): {
  label: string
  tone: 'healthy' | 'strained' | 'paranoia' | 'critical'
} {
  if (sanity > 65) return { label: '圣躬康健', tone: 'healthy' }
  if (sanity > 40) return { label: '宵衣旰食', tone: 'strained' }
  if (sanity > 20) return { label: '圣心多疑', tone: 'paranoia' }
  return { label: '油尽灯枯', tone: 'critical' }
}

export function getCompassArchetype(central: number, pragmatic: number): {
  title: string
  desc: string
} {
  if (central >= 3 && pragmatic >= 2) {
    return {
      title: '铁腕权变之主',
      desc: '不拘祖制、集权独断，以雷霆手段劈开晚明死局。',
    }
  }
  if (central >= 3 && pragmatic <= -1) {
    return {
      title: '刚烈守礼之君',
      desc: '乾纲独断而恪守圣道，宁折不弯，令百官敬畏交加。',
    }
  }
  if (central <= -2 && pragmatic >= 2) {
    return {
      title: '借势周旋之君',
      desc: '善在派系夹缝中以利易权，虽损威严却换得喘息之机。',
    }
  }
  if (central <= -2 && pragmatic <= -1) {
    return {
      title: '守成妥协之主',
      desc: '试图以祖宗成法调和士林与勋戚，然乱世难容温吞。',
    }
  }
  return {
    title: '中道孤行之君',
    desc: '在集权与妥协、礼法与权变间走钢丝，步步惊心。',
  }
}
