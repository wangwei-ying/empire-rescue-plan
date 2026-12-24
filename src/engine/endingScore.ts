import { getCompassArchetype } from './fogOfWar'
import type { EndingRule, GameState, ScenarioPack } from './schema'

export type GradeRank = 'S+' | 'S' | 'A' | 'B' | 'C' | 'D'

export interface DimensionScore {
  key: 'military' | 'economy' | 'stability' | 'authority' | 'insight'
  label: string
  score: number
  max: number
  comment: string
}

export interface MilestoneTag {
  label: string
  tone: 'positive' | 'negative' | 'neutral'
}

export interface EndingSummaryMeta {
  groupId: string
  groupName: string
  posthumousTitle: string
  verdictQuote: string
  shareHook: string
}

export interface EndingEvaluation {
  totalScore: number
  grade: GradeRank
  gradeLabel: string
  posthumousTitle: string
  verdictQuote: string
  shareHook: string
  groupId: string
  dimensions: DimensionScore[]
  milestones: MilestoneTag[]
  historianVerdict: string
  archetypeTitle: string
  archetypeDesc: string
  turnsSurvived: number
  shareText: string
}

export const ENDING_META_MAP: Record<string, EndingSummaryMeta> = {
  ending_zhongxing: {
    groupId: 'zhongxing',
    groupName: '铁血中兴 · 崇祯中兴',
    posthumousTitle: '明毅宗 · 中兴烈皇帝',
    verdictQuote: '万历以来三十年积弊死局，竟被你于八季之内亲手劈开！',
    shareHook: '逆天改命！我劈开了晚明必死之局，达成《崇祯中兴》！',
  },
  ending_southern_ming_retreat: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 南渡保祚皇帝',
    verdictQuote: '断腕弃京而不失中枢，凭长江天堑与江南财赋留得大明百年火种。',
    shareHook: '审时度势衣冠南渡！我保住了大明江南半壁与北伐火种！',
  },
  ending_southern_ming: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 金陵再造皇帝',
    verdictQuote: '北地虽难一役定鼎，幸得早布东宫南下暗棋，使大明宗庙不绝。',
    shareHook: '早留东宫暗棋，大明于金陵重整山河！',
  },
  ending_puppet_final: {
    groupId: 'puppet',
    groupName: '权臣傀儡 · 深宫幽帝',
    posthumousTitle: '明恭宗 · 深宫守成皇帝',
    verdictQuote: '九门虽保、社稷未倾，然乾纲旁落内阁与厂卫，天子徒具虚名。',
    shareHook: '保住了紫禁城，却交出了皇权——我成了深宫里的傀儡天子。',
  },
  ending_warlords: {
    groupId: 'warlords',
    groupName: '藩镇割据 · 晚唐重演',
    posthumousTitle: '明闵宗 · 羁縻共主',
    verdictQuote: '大明熬过甲申年，却养出辽东与湖广两大骄镇，从此号令不出九门。',
    shareHook: '熬过了甲申年，却把大明玩成了晚唐藩镇割据……',
  },
  ending_warlords_mutinous: {
    groupId: 'warlords',
    groupName: '藩镇割据 · 晚唐重演',
    posthumousTitle: '明闵宗 · 边镇离散之君',
    verdictQuote: '猜忌克扣令九边寒心，京师虽未陷落，天下兵马已听调不听宣。',
    shareHook: '守住了京城，却丢了九边军心，晚唐藩镇重演！',
  },
  ending_alienated: {
    groupId: 'alienated',
    groupName: '众叛亲离 · 孤君独坐',
    posthumousTitle: '明厉宗 · 孤影铁腕皇帝',
    verdictQuote: '以酷政与厂卫高压硬撑过甲申大劫，满朝却已无一知心之臣。',
    shareHook: '铁腕撑过甲申大劫，却杀尽人心成了乾清宫孤君……',
  },
  ending_alienated_unrest: {
    groupId: 'alienated',
    groupName: '众叛亲离 · 孤君独坐',
    posthumousTitle: '明厉宗 · 严刑寡恩之君',
    verdictQuote: '外敌暂退而民心已尽，空城孤灯之下，大明元气已耗尽于苛政。',
    shareHook: '外敌未破九门，民心却已先碎——孤家寡人坐守空城。',
  },
  ending_bitter_stand: {
    groupId: 'bitter_stand',
    groupName: '残明苦守 · 血战延祚',
    posthumousTitle: '明哀宗 · 苦守延祚皇帝',
    verdictQuote: '虽未成万世中兴，却以寸土必争的惨烈苦守硬生生为大明续命十年。',
    shareHook: '财枯兵疲、伤痕累累，但我硬是没让大明倒在甲申年！',
  },
  ending_meishan_final: {
    groupId: 'meishan',
    groupName: '煤山悲歌 · 天子死社稷',
    posthumousTitle: '明思宗 · 殉社稷烈皇帝',
    verdictQuote: '八季呕心终难敌南北夹击，天子死社稷，留千古悲壮于万岁山。',
    shareHook: '鏖战八季终难挽狂澜，景阳钟响，独登万岁山……',
  },
  ending_mutiny: {
    groupId: 'mutiny',
    groupName: '九边兵变 · 财政崩盘',
    posthumousTitle: '明废宗 · 匮饷覆国之君',
    verdictQuote: '太仓彻底枯竭，九边勤王之师断饷反戈，帝国毁于钱粮崩盘。',
    shareHook: '太仓彻底见底，还没等到甲申年就被九边哗变掀翻了！',
  },
  ending_puppet_redline: {
    groupId: 'puppet_redline',
    groupName: '深宫傀儡 · 权臣架空',
    posthumousTitle: '明幽宗 · 失柄废帝',
    verdictQuote: '圣旨不出紫禁城半步，皇权归零之日，满朝已借清君侧架空天子。',
    shareHook: '皇权归零！还没熬到终局，就被满朝权臣彻底架空……',
  },
  ending_uprising: {
    groupId: 'uprising',
    groupName: '众叛亲离 · 京师内变',
    posthumousTitle: '明失宗 · 民变覆鼎之君',
    verdictQuote: '民心耗尽之夜，未待关外强敌叩关，京师九门已自内而破。',
    shareHook: '苛税加疫耗尽民心，京师九门还没见敌军就先内变了！',
  },
  ending_meishan_zhongyuan: {
    groupId: 'meishan_zhongyuan',
    groupName: '煤山悲歌 · 闯军破城',
    posthumousTitle: '明思宗 · 殉国烈皇帝',
    verdictQuote: '潼关晋北相继沦陷，大顺铁骑提前合围京师，景阳钟响无人应。',
    shareHook: '中原防线全面崩盘，闯军提前兵临城下……',
  },
  ending_meishan_liaodong: {
    groupId: 'meishan_liaodong',
    groupName: '煤山悲歌 · 山海失守',
    posthumousTitle: '明思宗 · 辽溃殉国皇帝',
    verdictQuote: '关宁防线彻底失守，八旗铁骑长驱入关，京师北门顷刻洞开。',
    shareHook: '山海关提前失守，八旗铁骑长驱直入京畿……',
  },
}

export const CODEX_ENDING_GROUPS: Array<{
  groupId: string
  title: string
  category: '终局' | '红线'
  summary: string
}> = [
  { groupId: 'zhongxing', title: '铁血中兴 · 崇祯中兴', category: '终局', summary: '劈开晚明死局，南北稳固、太仓充盈、乾纲独振。' },
  { groupId: 'southern_ming', title: '衣冠南渡 · 南京再造', category: '终局', summary: '密留东宫或果断南迁，凭长江天堑与东南财赋续祚。' },
  { groupId: 'bitter_stand', title: '残明苦守 · 血战延祚', category: '终局', summary: '财疲兵困却寸土不让，硬生生扛过甲申年续命十年。' },
  { groupId: 'warlords', title: '藩镇割据 · 晚唐重演', category: '终局', summary: '京师虽存，然左良玉、边镇尾大不掉，号令不出九门。' },
  { groupId: 'puppet', title: '权臣傀儡 · 深宫幽帝', category: '终局', summary: '一路妥协保住社稷，却交出财兵大权沦为虚君。' },
  { groupId: 'alienated', title: '众叛亲离 · 孤君独坐', category: '终局', summary: '极端铁腕熬过外患，却耗尽人心清流，成乾清宫孤影。' },
  { groupId: 'meishan', title: '煤山悲歌 · 天子死社稷', category: '终局', summary: '苦战八季终难挽天倾，独登万岁山殉社稷。' },
  { groupId: 'mutiny', title: '九边兵变 · 财政崩盘', category: '红线', summary: '国库跌穿 -6，九边断饷焚营哗变。' },
  { groupId: 'puppet_redline', title: '深宫傀儡 · 权臣架空', category: '红线', summary: '中途权威归零，被内阁厂卫联合架空。' },
  { groupId: 'uprising', title: '众叛亲离 · 京师内变', category: '红线', summary: '中途民心归零，京师饥民与兵丁自内破门。' },
  { groupId: 'meishan_zhongyuan', title: '煤山悲歌 · 闯军破城', category: '红线', summary: '中原防线归零，大顺主力提前合围北京。' },
  { groupId: 'meishan_liaodong', title: '煤山悲歌 · 山海失守', category: '红线', summary: '辽东防线归零，八旗铁骑提前破关南下。' },
]

function clampScore(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)))
}

function getGradeFromScore(score: number): { grade: GradeRank; label: string } {
  if (score >= 92) return { grade: 'S+', label: '千古一帝 · 逆天改命' }
  if (score >= 82) return { grade: 'S', label: '中兴雄主 · 挽狂澜于既倒' }
  if (score >= 70) return { grade: 'A', label: '乱世能君 · 力撑半壁山河' }
  if (score >= 56) return { grade: 'B', label: '苦守之主 · 功过半壁难平' }
  if (score >= 40) return { grade: 'C', label: '悲情末帝 · 积重终难返' }
  return { grade: 'D', label: '覆鼎危君 · 社稷倾于一旦' }
}

export function evaluateEnding(
  state: GameState,
  pack: ScenarioPack,
  ending: EndingRule,
): EndingEvaluation {
  const f = new Set(state.flags)
  const meta = ENDING_META_MAP[ending.id] ?? {
    groupId: ending.id,
    groupName: ending.title,
    posthumousTitle: '大明思宗皇帝',
    verdictQuote: '八季春秋尘埃落定，功过留待后人评说。',
    shareHook: `我打出了《${ending.title}》结局！`,
  }

  // 1. 社稷军防 (0..25)
  const frontAvg = (state.frontlines.liaodong + state.frontlines.zhongyuan) / 2
  let milScore = (frontAvg / 100) * 14 + (state.resources.military / 10) * 6
  if (f.has('tongguan_victory')) milScore += 2
  if (f.has('ningwu_victory') || f.has('ningwu_held')) milScore += 2
  if (f.has('juyong_grand_victory')) milScore += 2
  if (f.has('imperial_cannon_foundry')) milScore += 1
  if (f.has('tongguan_disaster')) milScore -= 3
  const militaryDim: DimensionScore = {
    key: 'military',
    label: '社稷军防',
    score: clampScore(milScore, 0, 25),
    max: 25,
    comment:
      frontAvg >= 70
        ? '南北防线如铁桶，破贼御清两不误'
        : frontAvg >= 45
          ? '勉力撑住关隘，战线尚存余力'
          : '双线烽火危殆，边军疲于奔命',
  }

  // 2. 太仓理财 (0..20)
  const budgetNorm = Math.max(0, Math.min(1, (state.resources.budget + 6) / 16))
  const corrNorm = Math.max(0, Math.min(1, (50 - state.corruption) / 50))
  let ecoScore = budgetNorm * 12 + corrNorm * 7 + (state.auditedKeys.includes('budget') ? 1 : 0)
  if (f.has('inflation_crisis')) ecoScore -= 3
  const economyDim: DimensionScore = {
    key: 'economy',
    label: '太仓理财',
    score: clampScore(ecoScore, 0, 20),
    max: 20,
    comment:
      state.resources.budget >= 4 && state.corruption <= 20
        ? '开源节流兼施，太仓渐复生机'
        : state.resources.budget >= 0
          ? '勉强维持收支，未至断饷绝境'
          : '银库赤字缠身，军国捉襟见肘',
  }

  // 3. 民心国本 (0..20)
  let stabScore = (state.resources.stability / 10) * 15
  if (f.has('plague_controlled')) stabScore += 3
  if (f.has('sun_relief_strategy')) stabScore += 2
  if (f.has('capital_plague_devastated')) stabScore -= 5
  if (f.has('henan_tax_hike')) stabScore -= 2
  const stabilityDim: DimensionScore = {
    key: 'stability',
    label: '民心国本',
    score: clampScore(stabScore, 0, 20),
    max: 20,
    comment:
      state.resources.stability >= 7
        ? '赈灾防疫得法，民心尚怀大明'
        : state.resources.stability >= 4
          ? '虽有苛赋流离，京畿未至沸反'
          : '饿殍遍野怨声载道，民心大失',
  }

  // 4. 乾纲驭臣 (0..20)
  let authScore = (state.resources.authority / 10) * 11
  if (f.has('ni_premier')) authScore += 3
  if (f.has('wu_tamed')) authScore += 3
  if (f.has('shanxi_traitors_purged')) authScore += 2
  if (f.has('zhou_file_clean')) authScore += 1
  if (f.has('zuo_warlord_formed')) authScore -= 4
  if (f.has('chen_yan_promoted')) authScore -= 2
  if (f.has('eunuch_unchecked')) authScore -= 2
  const authorityDim: DimensionScore = {
    key: 'authority',
    label: '乾纲驭臣',
    score: clampScore(authScore, 0, 20),
    max: 20,
    comment:
      state.factions.donglin <= 18 || f.has('eunuch_unchecked')
        ? '厂卫专权清洗文官，朝堂离心人人自危'
        : state.resources.authority >= 7 && !f.has('zuo_warlord_formed')
          ? '恩威并施驾驭文武，号令畅行天下'
          : state.resources.authority >= 4
            ? '朝堂派系牵制，政令时有阻滞'
            : '皇权微弱旁落，文武各自怀心',
  }

  // 5. 圣躬明察 (0..15)
  const turnRatio = Math.min(1, state.turn / pack.config.maxTurns)
  let insScore =
    turnRatio * 7 +
    (state.resources.sanity / 100) * 5 +
    Math.min(3, state.auditedKeys.length * 0.8)
  if (f.has('intel_wu_verified') || f.has('intel_henan_deep') || f.has('intel_shanxi_verified')) {
    insScore += 2
  }
  const insightDim: DimensionScore = {
    key: 'insight',
    label: '圣躬明察',
    score: clampScore(insScore, 0, 15),
    max: 15,
    comment:
      state.resources.sanity <= 40
        ? '连夜焦劳燃命过度，疑云暗生心魔'
        : state.resources.sanity >= 65 && state.auditedKeys.length >= 2
          ? '拨开迷雾不中离间，圣心沉稳如山'
          : '于迷雾中摸索前行，虚实半明半暗',
  }

  const dimensions = [militaryDim, economyDim, stabilityDim, authorityDim, insightDim]
  let rawTotal = dimensions.reduce((sum, d) => sum + d.score, 0)

  // Calibrate total score cleanly with ending narrative tier so score never contradicts ending
  if (ending.triggerOnRedLine) {
    rawTotal = Math.min(rawTotal, Math.round(20 + state.turn * 4.5))
  } else if (ending.id === 'ending_zhongxing') {
    rawTotal = Math.max(82, Math.min(100, rawTotal + 4))
  } else if (ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming') {
    rawTotal = Math.max(66, Math.min(89, rawTotal))
  } else if (ending.id === 'ending_bitter_stand') {
    rawTotal = Math.max(58, Math.min(78, rawTotal))
  } else if (ending.id === 'ending_warlords' || ending.id === 'ending_warlords_mutinous') {
    rawTotal = Math.max(52, Math.min(73, rawTotal))
  } else if (ending.id === 'ending_puppet_final' || ending.id === 'ending_alienated' || ending.id === 'ending_alienated_unrest') {
    rawTotal = Math.max(46, Math.min(68, rawTotal))
  } else if (ending.id === 'ending_meishan_final') {
    rawTotal = Math.min(54, rawTotal)
  }

  const totalScore = clampScore(rawTotal, 5, 100)
  const { grade, label: gradeLabel } = getGradeFromScore(totalScore)

  // Collect defining milestones from player's actual flags
  const milestones: MilestoneTag[] = []
  if (f.has('zhou_file_clean') && f.has('raided_zhou')) {
    milestones.push({ label: '识破伪页 · 铁腕抄首辅', tone: 'positive' })
  } else if (f.has('zhou_file_tainted')) {
    milestones.push({ label: '轻信东厂瑕疵供词', tone: 'negative' })
  } else if (f.has('raided_zhou')) {
    milestones.push({ label: '当堂锁拿周延儒', tone: 'neutral' })
  }
  if (f.has('intel_henan_deep')) milestones.push({ label: '暗尾查获京城私粮栈', tone: 'positive' })
  if (f.has('tongguan_victory')) milestones.push({ label: '潼关大捷 · 挫败闯军', tone: 'positive' })
  if (f.has('tongguan_disaster')) milestones.push({ label: '催战郏县 · 秦军重创', tone: 'negative' })
  if (f.has('intel_wu_verified') && f.has('wu_tamed')) {
    milestones.push({ label: '复核蜡丸 · 震慑吴三桂', tone: 'positive' })
  } else if (f.has('intel_wu_unverified')) {
    milestones.push({ label: '刑讯口供险酿反间风波', tone: 'negative' })
  }
  if (f.has('plague_controlled')) milestones.push({ label: '精准遏止京师大疫', tone: 'positive' })
  if (f.has('capital_plague_devastated')) milestones.push({ label: '瞒疫失控 · 京畿惨烈', tone: 'negative' })
  if (f.has('ni_premier')) milestones.push({ label: '破格拜倪元璐为相', tone: 'positive' })
  if (f.has('chen_yan_promoted')) milestones.push({ label: '误用庸相陈演', tone: 'negative' })
  if (f.has('imperial_cannon_foundry')) milestones.push({ label: '力排众议建西洋炮局', tone: 'positive' })
  if (f.has('zuo_warlord_formed')) milestones.push({ label: '纵容左良玉成骄镇', tone: 'negative' })
  if (f.has('sent_li_jiantai')) milestones.push({ label: '书生督师 · 兵败保定', tone: 'negative' })
  if (f.has('shanxi_traitors_purged')) milestones.push({ label: '雷霆拔除晋北内应', tone: 'positive' })
  if (f.has('prince_sent_south')) milestones.push({ label: '密遣东宫南下金陵', tone: 'neutral' })
  if (f.has('ningwu_victory')) milestones.push({ label: '红夷炮驰援 · 宁武大捷', tone: 'positive' })
  if (f.has('juyong_grand_victory')) milestones.push({ label: '居庸关击溃大顺主力', tone: 'positive' })
  if (f.has('emperor_sailed_south')) milestones.push({ label: '甲申三月 · 衣冠南渡', tone: 'neutral' })

  const topMilestones = milestones.slice(0, 6)

  // Compose dynamic Taishigong historian commentary
  const clauses: string[] = []
  if (f.has('zhou_file_clean') && f.has('raided_zhou')) {
    clauses.push('御政之初识破东厂伪页，凭铁证当堂拿办首辅')
  } else if (f.has('zhou_file_tainted') && f.has('eunuch_unchecked')) {
    clauses.push('轻信东厂刑讯伪供并虚相揽权，致厂卫坐大、清流尽散')
  } else if (f.has('henan_tax_hike')) {
    clauses.push('大旱之年强征河南剿饷，埋下流民沸反隐患')
  }
  if (f.has('tongguan_victory')) {
    clauses.push('力排言官保住孙传庭秦兵，于潼关挫败闯贼')
  } else if (f.has('tongguan_disaster')) {
    clauses.push('听信空谈严旨催战，致秦军折损于郏县暴雨')
  }
  if (f.has('capital_plague_devastated')) {
    clauses.push('盛夏误信顺天府粉饰太平，终致京师恶疫横行')
  } else if (f.has('plague_controlled')) {
    clauses.push('盛夏果断封坊施药，保住京师军民元气')
  }
  if (f.has('imperial_cannon_foundry') && f.has('ningwu_victory')) {
    clauses.push('铸造西洋红夷重炮驰援宁武，保住虎将周遇吉')
  } else if (state.resources.sanity <= 40) {
    clauses.push('连夜燃命致圣心多疑，虽挡外患却耗尽君臣情义')
  } else if (f.has('zuo_warlord_formed')) {
    clauses.push('封侯纵容湖广悍将，终成尾大不掉之骄镇')
  } else if (f.has('prince_sent_south')) {
    clauses.push('危急关头密遣东宫南下金陵，为大明暗留宗庙血脉')
  }

  const historianVerdict =
    clauses.length > 0
      ? `太史公曰：${clauses.join('；')}。${meta.verdictQuote}`
      : `太史公曰：历时 ${state.turn} 季惊涛骇浪，${meta.verdictQuote}`

  const archetype = getCompassArchetype(state.compass.central, state.compass.pragmatic)

  const milestoneLine =
    topMilestones.length > 0
      ? `📌 本局史迹：${topMilestones.slice(0, 4).map((m) => m.label).join(' / ')}`
      : ''

  const shareText = [
    `【《帝国拯救计划 · 大明崇祯》甲申终局战报】`,
    `🏆 结局：${ending.title}（${grade} 级 · ${totalScore}/100 分）`,
    `👑 青史谥号：${meta.posthumousTitle}｜${archetype.title}`,
    `📊 五维政绩：军防 ${militaryDim.score}/${militaryDim.max} · 理财 ${economyDim.score}/${economyDim.max} · 民心 ${stabilityDim.score}/${stabilityDim.max} · 驭臣 ${authorityDim.score}/${authorityDim.max} · 明察 ${insightDim.score}/${insightDim.max}`,
    `🗺️ 终局态势：撑过第 ${state.turn}/${pack.config.maxTurns} 季｜辽东 ${state.frontlines.liaodong}% / 中原 ${state.frontlines.zhongyuan}%｜太仓 ${state.resources.budget}`,
    milestoneLine,
    `📜 ${meta.shareHook}`,
    `👉 手机/电脑直接开局：https://wangwei-ying.github.io/empire-rescue-plan/`,
  ]
    .filter(Boolean)
    .join('\n')

  return {
    totalScore,
    grade,
    gradeLabel,
    posthumousTitle: meta.posthumousTitle,
    verdictQuote: meta.verdictQuote,
    shareHook: meta.shareHook,
    groupId: meta.groupId,
    dimensions,
    milestones: topMilestones,
    historianVerdict,
    archetypeTitle: archetype.title,
    archetypeDesc: archetype.desc,
    turnsSurvived: state.turn,
    shareText,
  }
}

const CODEX_STORAGE_KEY = 'empire-rescue-plan:unlocked-endings:v1'

export interface UnlockedEndingRecord {
  groupId: string
  bestScore: number
  bestGrade: GradeRank
  endingTitle: string
  unlockedAt: number
}

export function loadUnlockedEndings(): Record<string, UnlockedEndingRecord> {
  try {
    const raw = window.localStorage.getItem(CODEX_STORAGE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as Record<string, UnlockedEndingRecord>
  } catch {
    return {}
  }
}

export function recordUnlockedEnding(
  evaluation: EndingEvaluation,
  endingTitle: string,
): Record<string, UnlockedEndingRecord> {
  const current = loadUnlockedEndings()
  const prev = current[evaluation.groupId]
  const next: Record<string, UnlockedEndingRecord> = {
    ...current,
    [evaluation.groupId]: {
      groupId: evaluation.groupId,
      bestScore: prev ? Math.max(prev.bestScore, evaluation.totalScore) : evaluation.totalScore,
      bestGrade:
        prev && prev.bestScore > evaluation.totalScore ? prev.bestGrade : evaluation.grade,
      endingTitle,
      unlockedAt: Date.now(),
    },
  }
  try {
    window.localStorage.setItem(CODEX_STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage failures
  }
  return next
}
