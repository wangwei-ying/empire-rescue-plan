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

export interface CharacterFate {
  name: string
  title: string
  fate: string
  tone: 'positive' | 'negative' | 'neutral'
}

export interface ReignChapter {
  domain: string
  title: string
  narrative: string
}

export interface HistoryRewrite {
  topic: string
  realHistory: string
  yourChange: string
  outcome: 'rewritten' | 'repeated' | 'diverged'
}

export interface TurnDeedItem {
  kind: 'dialogue' | 'decree' | 'memorial' | 'trigger' | 'burn'
  tag: string
  title: string
  summary: string
}

export interface TurnChronicleSummary {
  turn: number
  dateLabel: string
  seasonTitle: string
  deeds: TurnDeedItem[]
  compactLine: string
}

export interface EndingSummaryMeta {
  groupId: string
  groupName: string
  posthumousTitle: string
  epicQuote: string
  verdictClose: string
  shareHook: string
}

export interface EndingEvaluation {
  totalScore: number
  grade: GradeRank
  gradeLabel: string
  posthumousTitle: string
  epicQuote: string
  shareHook: string
  groupId: string
  dimensions: DimensionScore[]
  milestones: MilestoneTag[]
  enactedDecreeNames: string[]
  turnSummaries: TurnChronicleSummary[]
  reignChapters: ReignChapter[]
  historyRewrites: HistoryRewrite[]
  characterFates: CharacterFate[]
  decadeAftermath: string
  historianVerdict: string
  archetypeTitle: string
  archetypeDesc: string
  turnsSurvived: number
  shareText: string
}

export const ENDING_META_MAP: Record<string, EndingSummaryMeta> = {
  ending_zhongxing_total: {
    groupId: 'zhongxing',
    groupName: '大明再造 · 荡平寇虏',
    posthumousTitle: '明毅宗 · 荡寇中兴武皇帝',
    epicQuote: '「先灭闯逆于中原，再破八旗于山海，亲手重写十七世纪华夏史！」',
    verdictClose:
      '非但未演煤山悲歌，更先破李自成于中原、再集全国精锐大破多尔衮八旗于山海关外，彻底改写晚明三十年国运，功业直追洪武永乐！',
    shareHook: '彻底逆天改命！我提前荡平李自成、山海关外击溃多尔衮，打出最高结局《大明再造 · 荡平寇虏》！',
  },
  ending_zhongxing: {
    groupId: 'zhongxing',
    groupName: '铁血中兴 · 崇祯中兴',
    posthumousTitle: '明毅宗 · 中兴烈皇帝',
    epicQuote: '「一朝劈开三十载绝症死局，燕山风雪重见大明日月旗。」',
    verdictClose:
      '自万历末年积重三十载之必死棋局，竟以铁血、明察与变法之胆硬生生劈出中兴新天，使社稷转危为安、黎民重见升平，诚古今罕见之挽澜雄主也！',
    shareHook: '逆天改命！我于甲申绝境劈开三十年死局，亲手铸就《崇祯中兴》！',
  },
  ending_southern_ming_retreat: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 南渡保祚皇帝',
    epicQuote: '「暂别燕京故宫雨雪，犹保江左衣冠与他日北伐雄心。」',
    verdictClose:
      '宁负一时弃京之骂名，不殉无谓玉碎之虚节；保全完整中枢、内帑典章与东南财赋以待北伐天时，免蹈诸王内斗覆辙，实乃乱世深谋之断腕雄主。',
    shareHook: '断腕弃京而不失中枢！我率大明衣冠南渡金陵，留得百年北伐火种！',
  },
  ending_southern_ming: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 金陵再造皇帝',
    epicQuote: '「紫金山下钟鼓重鸣，江淮烟波续起大明百年薪火。」',
    verdictClose:
      '北国虽难毕其功于一役，幸赖早布东宫南下暗棋，使大明宗庙未绝、江左半壁长存，功过得失足令后世史家反复深思。',
    shareHook: '早留东宫金陵暗棋，大明于江南重整山河、薪火未绝！',
  },
  ending_puppet_final: {
    groupId: 'puppet',
    groupName: '权臣傀儡 · 深宫幽帝',
    posthumousTitle: '明恭宗 · 深宫守成皇帝',
    epicQuote: '「保住了九门砖石与朱门牌匾，却交出了天子最后一把剑。」',
    verdictClose:
      '社稷虽免倾覆于甲申之春，然屡屡退让令乾纲尽坠于阁臣与权贵之手；空拥九五虚名而难行一纸新政，悲夫！',
    shareHook: '紫禁城保住了，皇权却没了——我成了乾清宫里最体面的活玉玺。',
  },
  ending_warlords: {
    groupId: 'warlords',
    groupName: '藩镇割据 · 晚唐重演',
    posthumousTitle: '明闵宗 · 羁縻共主',
    epicQuote: '「躲过了甲申亡国之劫，却步入了号令不出九门的晚唐黄昏。」',
    verdictClose:
      '外患暂止而骄镇已成，武昌与山海各自拥兵自重、截留税赋；紫禁城龙旗虽在，天下早已四分五裂，大明终入晚唐旧辙。',
    shareHook: '熬过了甲申年，却养出辽东湖广两大骄镇，晚唐藩镇重演！',
  },
  ending_warlords_mutinous: {
    groupId: 'warlords',
    groupName: '藩镇割据 · 晚唐重演',
    posthumousTitle: '明闵宗 · 边镇离散之君',
    epicQuote: '「燕京犹悬大明正朔，万里九边却已各自为王。」',
    verdictClose:
      '猜忌克扣寒透宿将之心，战火甫歇而藩镇林立；天子号令不出京畿百里，帝国自此陷入漫长内耗。',
    shareHook: '守住了京城，却丢了万里九边军心，大明滑入藩镇割据黄昏！',
  },
  ending_alienated: {
    groupId: 'alienated',
    groupName: '众叛亲离 · 孤君独坐',
    posthumousTitle: '明厉宗 · 孤影铁腕皇帝',
    epicQuote: '「挡住了关外铁骑与中原烽烟，却烧尽了满朝最后一分信托。」',
    verdictClose:
      '以酷政厂卫硬抗甲申大劫，虽保龙椅未倾、外敌未入，然清流凋零、君臣猜忌、心神俱疲，空留孤君独坐长明灯下，终失帝国元气。',
    shareHook: '铁腕撑过甲申大劫，却杀尽人心成了乾清宫孤君……值吗？',
  },
  ending_alienated_unrest: {
    groupId: 'alienated',
    groupName: '众叛亲离 · 孤君独坐',
    posthumousTitle: '明厉宗 · 严刑寡恩之君',
    epicQuote: '「外敌暂退于九门之外，怨火早已燃遍万里山河。」',
    verdictClose:
      '重税戒严虽勉强压住一时烽火，却彻底耗尽天下苍生之望；孤家寡人坐拥空城，大明之危实未尝一日解也。',
    shareHook: '外敌没能破城，民心却已被苛政烧干——空城孤君坐听四面楚歌。',
  },
  ending_bitter_stand: {
    groupId: 'bitter_stand',
    groupName: '残明苦守 · 血战延祚',
    posthumousTitle: '明哀宗 · 苦守延祚皇帝',
    epicQuote: '「太仓已空、甲胄皆裂，唯北京九门大明龙旗至死未倒！」',
    verdictClose:
      '虽财疲兵困未能成就万世中兴，然以残躯硬撼南北铁蹄、力阻煤山悲剧，硬生生为垂死大明抢回续命十年！',
    shareHook: '财枯兵疲、满身伤痕，但我硬是没让大明倒在甲申三月！',
  },
  ending_meishan_final: {
    groupId: 'meishan',
    groupName: '煤山悲歌 · 天子死社稷',
    posthumousTitle: '明思宗 · 殉社稷烈皇帝',
    epicQuote: '「景阳钟响空殿无臣，独登万岁山以身殉二百七十六年社稷。」',
    verdictClose:
      '十二季宵衣旰食终难挽天倾，然天子死社稷、不降不走不割地，那一树古槐之下，终成华夏史册最苍凉的绝唱。',
    shareHook: '鏖战十二季终难挽天倾，景阳钟响，独登万岁山以身殉社稷……',
  },
  ending_mutiny: {
    groupId: 'mutiny',
    groupName: '九边兵变 · 财政崩盘',
    posthumousTitle: '明废宗 · 匮饷覆国之君',
    epicQuote: '「强敌未破万里长城，太仓一纸赤字先焚了九边大营。」',
    verdictClose:
      '兵马未动粮草先行，太仓彻底枯竭之日，纵有十万雄师亦反戈相向；帝国未亡于外敌锋镝，而覆于财政崩盘，堪为后世鉴。',
    shareHook: '太仓彻底见底！还没撑到甲申年，先被欠饷九边反戈掀翻了……',
  },
  ending_puppet_redline: {
    groupId: 'puppet_redline',
    groupName: '深宫傀儡 · 权臣架空',
    posthumousTitle: '明幽宗 · 失柄废帝',
    epicQuote: '「御印犹温而政令不出宫门，龙椅之上已无真天子。」',
    verdictClose:
      '皇权尽失于频频失算与妥协之间，未及甲申终局已被权臣联手架空；空留天子冠冕，诚可叹也。',
    shareHook: '皇权归零！还没熬到甲申年，就被满朝权臣联手架空成深宫囚徒……',
  },
  ending_uprising: {
    groupId: 'uprising',
    groupName: '众叛亲离 · 京师内变',
    posthumousTitle: '明失宗 · 民变覆鼎之君',
    epicQuote: '「未待关外强敌叩关，京师九门已先自内而破；水能载舟，亦能覆舟。」',
    verdictClose:
      '旱蝗加饷、劣币瞒疫并发，彻底逼碎京畿百万生民忍耐；内变骤起而社稷倾颓，非天亡之，实失民心也。',
    shareHook: '苛税瞒疫耗尽民心，京师九门还没见敌军就先自内而破了！',
  },
  ending_meishan_zhongyuan: {
    groupId: 'meishan_zhongyuan',
    groupName: '煤山悲歌 · 闯军破城',
    posthumousTitle: '明思宗 · 殉国烈皇帝',
    epicQuote: '「潼关失而晋北溃，大顺铁骑提前踏碎燕京长夜。」',
    verdictClose:
      '中原门户洞开、秦晋援绝，大顺铁骑长驱合围京师；景阳钟绝响于万岁山巅，大明国祚提前终结。',
    shareHook: '中原防线彻底崩盘，大顺铁骑提前兵临紫禁城下……',
  },
  ending_meishan_liaodong: {
    groupId: 'meishan_liaodong',
    groupName: '煤山悲歌 · 山海失守',
    posthumousTitle: '明思宗 · 辽溃殉国皇帝',
    epicQuote: '「宁远焦土，山海洞开，万里长城终难挡凛冬八旗铁蹄。」',
    verdictClose:
      '关宁铁骑瓦解而山海关失守，八旗长驱入塞直逼燕京；北门一破而大势已去，悲哉壮哉！',
    shareHook: '山海关提前失守，八旗铁骑长驱入塞直抵京畿……',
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
  { groupId: 'meishan', title: '煤山悲歌 · 天子死社稷', category: '终局', summary: '苦战十二季终难挽天倾，独登万岁山殉社稷。' },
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

function alignDimensionsToTarget(dims: DimensionScore[], targetTotal: number): DimensionScore[] {
  const result = dims.map((d) => ({ ...d }))
  let diff = targetTotal - result.reduce((s, d) => s + d.score, 0)
  let guard = 0
  while (diff !== 0 && guard++ < 200) {
    let changed = false
    if (diff > 0) {
      for (const d of result) {
        if (diff > 0 && d.score < d.max) {
          d.score += 1
          diff -= 1
          changed = true
        }
      }
    } else {
      for (const d of [...result].reverse()) {
        if (diff < 0 && d.score > 0) {
          d.score -= 1
          diff += 1
          changed = true
        }
      }
    }
    if (!changed) break
  }
  return result
}

function cleanSentenceTrim(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, ' ').trim().replace(/[。！？；，、]+$/, '')
  if (clean.length <= maxChars) return clean
  // Prefer breaking at Chinese punctuation within range
  const slice = clean.slice(0, maxChars)
  const lastBreak = Math.max(
    slice.lastIndexOf('。'),
    slice.lastIndexOf('；'),
    slice.lastIndexOf('！'),
    slice.lastIndexOf('，'),
  )
  if (lastBreak >= Math.floor(maxChars * 0.55)) {
    return slice.slice(0, lastBreak).replace(/[，；。！、]+$/, '')
  }
  return slice.replace(/[，；。！、]+$/, '') + '…'
}

function shortTitleLabel(raw: string): string {
  // e.g. "奉天殿廷议：辽东欠饷与太仓迷雾" -> "奉天殿廷议"
  const idx = raw.indexOf('：')
  if (idx > 0 && idx <= 9) return raw.slice(0, idx)
  return raw.replace(/^《|》$/g, '').slice(0, 10)
}

/**
 * Build a turn-by-turn chronological chronicle of EVERYTHING the player did in every turn (1..state.turn).
 */
function buildTurnSummaries(
  state: GameState,
  pack: ScenarioPack,
): TurnChronicleSummary[] {
  const result: TurnChronicleSummary[] = []

  for (let t = 1; t <= state.turn; t++) {
    const dateLabel = pack.config.turnDates[t - 1] ?? `第 ${t} 季`
    const seasonTitle = pack.config.turnTitles[t - 1] ?? '军国朝政'
    const turnEntries = state.chronicle.filter((c) => c.turn === t)
    const deeds: TurnDeedItem[] = []
    const compactParts: string[] = []

    for (const item of turnEntries) {
      if (item.category === 'resolution') continue

      if (item.category === 'dialogue') {
        const raw = item.summary.replace(/^陛下裁决：/, '').trim()
        const splitIdx = raw.indexOf(' — ')
        const choicePart = splitIdx >= 0 ? raw.slice(0, splitIdx).trim() : raw
        const outcomePart = splitIdx >= 0 ? raw.slice(splitIdx + 3).trim() : ''
        const fullSummary = outcomePart
          ? `${choicePart} → ${outcomePart}`
          : choicePart
        deeds.push({
          kind: 'dialogue',
          tag: '圣裁',
          title: item.title,
          summary: fullSummary,
        })
        const snippetSource = outcomePart || choicePart.replace(/^[「“]|[」”]$/g, '')
        compactParts.push(
          `【${shortTitleLabel(item.title)}】${cleanSentenceTrim(snippetSource, 32)}`,
        )
      } else if (item.category === 'decree') {
        const cleanTitle = item.title.replace(/^颁布/, '')
        deeds.push({
          kind: 'decree',
          tag: '诏书',
          title: item.title,
          summary: item.summary,
        })
        compactParts.push(`颁${cleanTitle}`)
      } else if (item.category === 'memorial') {
        const cleanTitle = item.title.replace(/^朱批/, '')
        const stampMatch = item.summary.match(/^【([^】]+)】(.*)$/)
        const stamp = stampMatch ? stampMatch[1] : '朱批'
        const detail = stampMatch ? stampMatch[2].trim() : item.summary
        deeds.push({
          kind: 'memorial',
          tag: '朱批',
          title: `${cleanTitle}（${stamp}）`,
          summary: detail,
        })
        compactParts.push(`批${cleanTitle}（${stamp}）`)
      } else if (item.category === 'trigger') {
        const cleanTitle = item.title.replace(/^【前事余波】\s*/, '').replace(/[。！？；]+$/, '')
        deeds.push({
          kind: 'trigger',
          tag: '余波',
          title: cleanTitle,
          summary: item.summary,
        })
        compactParts.push(`余波：${cleanTitle}`)
      } else if (item.category === 'burn') {
        deeds.push({
          kind: 'burn',
          tag: '燃命',
          title: item.title,
          summary: item.summary,
        })
        compactParts.push('秉烛燃命批政')
      }
    }

    let compactLine = compactParts
      .map((p) => p.replace(/[。！？；]+$/, ''))
      .join('；')
    if (!compactLine) {
      const resItem = turnEntries.find((c) => c.category === 'resolution')
      compactLine = resItem
        ? cleanSentenceTrim(resItem.summary, 64)
        : '本季依例批红理事，维系南北军防与太仓收支'
    } else if (!/[。！？]$/.test(compactLine)) {
      compactLine += '。'
    }

    result.push({
      turn: t,
      dateLabel,
      seasonTitle,
      deeds,
      compactLine,
    })
  }

  return result
}

/**
 * Build detailed 3-domain chronicle of EVERYTHING the player did and changed across the campaign.
 */
function buildReignChapters(
  state: GameState,
  pack: ScenarioPack,
  f: Set<string>,
  enactedDecreeNames: string[],
): ReignChapter[] {
  // 1. 朝纲与财赋变革
  const courtActs: string[] = []
  if (f.has('zhou_file_clean') && f.has('raided_zhou')) {
    courtActs.push('初登危局即于乾清宫识破东厂夹带的攀咬伪页、亲手焚毁伪证，随即凭太仓真账与苏州票根在奉天殿当堂锁拿首辅周延儒抄没赃银')
  } else if (f.has('zhou_file_tainted') && f.has('raided_zhou')) {
    courtActs.push('未细核东厂密档便在奉天殿强压百官抄没周延儒府邸，虽夺回巨银却引爆满朝对党狱重演的恐慌')
  } else if (f.has('warned_zhou')) {
    courtActs.push('退朝后屏退左右亮出苏州暗账敲打周延儒，迫使江南官商带头认捐，保住朝堂体面却埋下阴奉阳违隐患')
  } else if (f.has('henan_tax_hike')) {
    courtActs.push('未能揭破户部太仓假账，无奈准内阁之请于大旱之年加征河南应急剿饷')
  } else {
    courtActs.push('力排内阁加税之议，宁愿拆补宫中内帑亦不肯向灾区再增苛派')
  }

  if (f.has('jiangnan_crackdown')) {
    courtActs.push('面对江南士林罢市滞漕，你下令锁拿带头举人入诏狱，以高压手段强催东南积欠')
  } else if (f.has('raided_zhou')) {
    courtActs.push('周案引发江南漕运震荡后，你以盐引利益与清流折中妥协，迅速恢复了运河银粮北上')
  }

  if (f.has('ni_premier')) {
    courtActs.push('内阁易相之际力排谄媚小人，破格擢升硬骨实干派倪元璐出任首辅，整肃六部推诿积弊')
  } else if (f.has('chen_yan_promoted')) {
    courtActs.push('易相时启用圆滑庸臣陈演掌印，虽换得朝堂一时顺耳，却令京官卖官鬻爵之风死灰复燃')
  } else if (f.has('eunuch_unchecked')) {
    courtActs.push('索性虚悬首辅大位、乾纲独断直领六部并纵容司礼监协理票拟，令皇权高度集中而厂卫失控')
  }

  if (f.has('princes_taxed') || f.has('clan_alienated')) {
    courtActs.push('面对哭穷藏银的国丈周奎与东南藩王，你打破宗室优待旧例强借窖银充作军资，彻底震动皇亲勋戚')
  }

  if (enactedDecreeNames.length > 0) {
    courtActs.push(`全盘任内先后御笔颁行${enactedDecreeNames.map((n) => `《${n}》`).join('、')}共 ${enactedDecreeNames.length} 道国家大政`)
  }

  const corrStart = pack.config.initialState.corruption
  const corrDiff = state.corruption - corrStart
  const corrSummary =
    corrDiff <= -15
      ? `官僚贪墨损耗由初始 ${corrStart}% 铁腕压降至 ${state.corruption}%，太仓漏卮大为扭转`
      : corrDiff < 0
        ? `官僚贪墨损耗由 ${corrStart}% 缓降至 ${state.corruption}%，吏治稍见起色`
        : `官僚贪墨损耗终局仍达 ${state.corruption}%，积弊深重未能根除`
  courtActs.push(`至第 ${state.turn} 季结算时，${corrSummary}，真实太仓定格为 ${state.resources.budget}，皇家权威为 ${state.resources.authority}/10。`)

  // 2. 南北战局与兵制重塑
  const milActs: string[] = []
  if (f.has('wu_funded_t1')) {
    milActs.push('崇祯十五年冬砸锅卖铁全额发足关宁辽饷，率先稳住辽东宁锦军心')
  } else if (f.has('liaodong_eunuch_monitor')) {
    milActs.push('初年对关宁铁骑采取半饷加派内臣监军之策，虽省现银却令边将心生芥蒂')
  } else if (f.has('wu_resentment')) {
    milActs.push('怒斥吴三桂挟寇要价并令其就地筹粮，直接激化山海关将帅嫌隙')
  }

  if (f.has('intel_wu_verified') && f.has('wu_tamed')) {
    milActs.push('截获盛京蜡丸密信后并未轻信酷刑口供，而是拨银另遣边关暗桩核实祖大寿私印，终在山海关不费大出血便彻底震慑吴三桂')
  } else if (f.has('intel_wu_unverified') && f.has('wu_tamed')) {
    milActs.push('凭未经复核的东厂刑讯口供硬压吴三桂，虽迫使其撤回索封，却在关宁军中埋下袁崇焕式的猜忌阴影')
  }

  if (f.has('sun_relief_strategy') && f.has('tongguan_victory')) {
    milActs.push('文华殿上亮出民间实据顶住言官催战，准孙传庭稳守练兵并兼行赈抚，终在盛夏潼关一役大破李自成主力')
  } else if (f.has('sun_ready') && f.has('tongguan_victory')) {
    milActs.push('力排满朝清谈催战，挤出重饷准孙传庭多练一季秦兵，换来盛夏潼关正面大捷')
  } else if (f.has('sun_rushed_battle')) {
    milActs.push('迫于太仓压力与言官弹劾严旨催战，致使尚未练成的秦兵冒雨出关、在郏县断粮惨败')
  }

  if (f.has('luoyang_recovered')) {
    milActs.push('岁末趁胜命秦军冒雪奇袭克复洛阳，久违地夺回中原战略主动权')
  } else if (f.has('shaanxi_fell')) {
    milActs.push('面对关中危机果断收缩弃守西安外围，保留残存老兵退守山西要隘')
  }

  if (f.has('imperial_cannon_foundry')) {
    milActs.push('力排工部守旧非议，重金礼聘澳门西洋铸炮师设立京师红夷炮局，彻底升级大明火器战力')
  }

  if (f.has('zhou_yuji_command')) {
    milActs.push('识破大学士李建泰书生谈兵避祸之心，驳回其请缨而改拜悍将周遇吉总督山西防务')
  } else if (f.has('sent_li_jiantai')) {
    milActs.push('准许李建泰散财督师并行推毂大典，终酿其滞留保定、未战先溃的荒唐闹剧')
  }

  if (f.has('intel_shanxi_verified') && f.has('shanxi_traitors_purged')) {
    milActs.push('北镇抚司审出晋北名单后坚持两路交叉核验，剔除被诬宿将、在闯军渡河前夜精准拔除大同宣府内应')
  } else if (f.has('intel_shanxi_raw') && f.has('shanxi_traitors_purged')) {
    milActs.push('照北镇抚司未核原单连夜血洗晋北十二将，虽清除了姜瓖等内鬼，却也错杀两员忠勇宿将')
  } else if (f.has('xuan_da_fell')) {
    milActs.push('晋北防务未能提前清奸，致大同宣府守将望风献城，战火直逼宁武关下')
  }

  if (f.has('ningwu_victory')) {
    milActs.push('二月宁武血战之际以新铸红夷重炮星夜驰援，轰碎闯军二十万攻城前锋并保住周遇吉性命')
  } else if (f.has('zhou_yuji_martyred')) {
    milActs.push('宁武关孤立无援，虎将周遇吉率五千死士巷战至最后一刻、阖家殉国')
  }

  if (f.has('wu_split_relief')) {
    milActs.push('危急关头令吴三桂亲守山海关挡住八旗、同时分遣五千关宁精骑轻装入卫京师，破解了两线死题')
  } else if (f.has('wu_recalled_full')) {
    milActs.push('为解京师之围忍痛弃守宁远、急调关宁全军入关，致使辽东门户向八旗洞开')
  }

  if (f.has('juyong_grand_victory')) {
    milActs.push('甲申三月于居庸关合围大破李自成中军大帐，一战击碎大顺北伐野望')
  }

  if (f.has('zuo_warlord_formed')) {
    milActs.push('对湖广左良玉一味封侯纵容，终使其演成劫掠江汉、听调不听宣的骄镇军阀')
  }

  milActs.push(`最终辽东防线定格 ${state.frontlines.liaodong}%、中原防线定格 ${state.frontlines.zhongyuan}%，全军战备达 ${state.resources.military}/10。`)

  // 3. 民生疫政与国运抉择
  const civicActs: string[] = []
  if (f.has('intel_henan_deep')) {
    civicActs.push('崇祯十五年冬微服暗访正阳门粥棚，强忍怒火暗尾公差，竟顺藤查获京城贵戚私粮栈倒卖河南赈粮的惊天黑幕')
  } else if (f.has('henan_alerted')) {
    civicActs.push('微服粥棚时当街亮牌救下受辱流民，赢得城南民心，却也打草惊蛇令幕后粮栈连夜毁账')
  } else if (f.has('intel_henan_famine')) {
    civicActs.push('微服雪夜从开封逃荒老农手中换得沾血催税票，亲手戳穿地方官「灾情已缓」的弥天大谎')
  }

  if (f.has('intel_plague_deep') && f.has('plague_controlled')) {
    civicActs.push('盛夏城南诡疫初起便冒死亲访义庄，揪出顺天府与大药行囤药发国难财的暗账，抄药施民、精准封控三处疫栈')
  } else if (f.has('plague_controlled')) {
    civicActs.push('盛夏不顾权贵阻挠果断封坊焚秽、开仓施药，将原本足以毁城的大明鼠疫死死遏止在萌芽之中')
  } else if (f.has('capital_plague_devastated')) {
    civicActs.push('盛夏误信陈演与顺天府粉饰太平之词严禁造谣，终令「疙瘩瘟」席卷九门、京师军民十去三四')
  }

  if (f.has('inflation_crisis')) {
    civicActs.push('为解燃眉之急强铸当十大钱，引发京师物价翻倍、商市萧条的恶果')
  }

  if (f.has('emperor_sailed_south')) {
    civicActs.push('甲申正月力排众议密遣东宫南下南京监国，三月危急之际果断启动运河接应密令，亲率大明中枢衣冠南渡金陵')
  } else if (f.has('prince_sent_south')) {
    civicActs.push('面对奉天殿南迁大辩采取「明拒暗遣」之策，一面安抚北方军心，一面密送东宫南下金陵保留宗庙退路')
  } else if (f.has('vowed_hold_beijing')) {
    civicActs.push('奉天殿上严词斩断一切南迁之议，誓言「天子守国门、与北京共存亡」，以破釜沉舟之志号令六军')
  }

  if (state.resources.sanity <= 40) {
    civicActs.push(`十二季焦劳之间你多次透支龙体燃命批政，终局心神仅剩 ${state.resources.sanity}/100，圣心多疑已深渗骨髓`)
  } else {
    civicActs.push(`全程克制焦躁、未陷燃命心魔，终局龙体心神仍稳守 ${state.resources.sanity}/100，民心稳定定格 ${state.resources.stability}/10`)
  }

  return [
    { domain: '朝纲财赋', title: '朝堂整肃与太仓变革', narrative: courtActs.join('；') },
    { domain: '南北兵事', title: '万里边防与火器兵制', narrative: milActs.join('；') },
    { domain: '民生暗线', title: '微服察情与甲申国策', narrative: civicActs.join('；') + '。' },
  ]
}

/**
 * Side-by-side comparison: Real 1640-1644 Ming History vs. What the Player Changed!
 */
function buildHistoryRewrites(
  state: GameState,
  ending: EndingRule,
  f: Set<string>,
): HistoryRewrite[] {
  const list: HistoryRewrite[] = []

  // 0a. 崇祯十三年洛阳福王之变
  if (f.has('luoyang_saved')) {
    list.push({
      topic: '崇祯十三年 · 洛阳福王之变',
      realHistory: '正史中洛阳福王一毛不拔致守军开城，李自成夺银数百万两赈民、从此势不可挡',
      yourChange: '本局你铁腕强借福王府半数窖银发饷赈民，保住洛阳重镇、掐断了闯军早期暴富之源',
      outcome: 'rewritten',
    })
  } else if (f.has('luoyang_fell_early')) {
    list.push({
      topic: '崇祯十三年 · 洛阳福王之变',
      realHistory: '正史中福王藏银拒捐致洛阳城破，闯军因夺王府窖银而兵锋暴涨',
      yourChange: '本局你顾忌宗室体面温言劝捐，未能阻止洛阳城破与闯军坐大',
      outcome: 'repeated',
    })
  }

  // 0b. 崇祯十四年松锦大战与洪承畴
  if (f.has('songjin_victory')) {
    list.push({
      topic: '崇祯十四年 · 松锦十三万大军决战',
      realHistory: '正史中崇祯严旨催战致笔架山粮绝，十三万关宁大军覆没、洪承畴被俘降清',
      yourChange: '本局你提前识破笔架山死穴并设下红夷炮伏击，反破八旗精骑、保全洪承畴与辽东主力',
      outcome: 'rewritten',
    })
  } else if (f.has('songjin_preserved')) {
    list.push({
      topic: '崇祯十四年 · 松锦十三万大军决战',
      realHistory: '正史中松锦一战耗尽大明关外数十年家底，洪承畴兵败被俘',
      yourChange: '本局你准洪承畴稳进保军，奇迹将十万关宁主力安全撤回宁远，保住辽东元气',
      outcome: 'rewritten',
    })
  } else if (f.has('songjin_disaster')) {
    list.push({
      topic: '崇祯十四年 · 松锦十三万大军决战',
      realHistory: '正史中严旨催战致笔架山失守，十三万明军溃散、洪承畴陷落敌手',
      yourChange: '本局你同样急于求成严旨催战，重演了松锦大溃败的历史惨剧',
      outcome: 'repeated',
    })
  }

  // 0c. 崇祯十四年开封黄河水患
  if (f.has('kaifeng_saved')) {
    list.push({
      topic: '开封危城与黄河大堤',
      realHistory: '正史中黄河决口淹没古都开封，三十万军民葬身鱼腹、中原化为泽国',
      yourChange: '本局你严禁掘堤并以重饷强运粮船入城，保住了开封古都与三十万生民',
      outcome: 'rewritten',
    })
  } else if (f.has('kaifeng_flooded')) {
    list.push({
      topic: '开封危城与黄河大堤',
      realHistory: '正史中黄河水灌开封，古都倾覆、百姓十不存一',
      yourChange: '本局你默许决堤水攻，虽暂退闯军却重演了三十万生灵涂炭之悲剧',
      outcome: 'repeated',
    })
  }

  // 1. 首辅周延儒与太仓迷雾
  if (f.has('raided_zhou')) {
    list.push({
      topic: '太仓假账与首辅之变',
      realHistory: '正史中周延儒蒙蔽拖延至崇祯十六年冬方被赐死，错失最佳整肃窗口',
      yourChange: f.has('zhou_file_clean')
        ? '本局你在崇祯十五年冬即识破东厂伪页，凭铁证当堂抄家追赃，提前一年震慑江南官商'
        : '本局你当堂雷霆抄家周延儒追回巨银，但也因未核伪供引爆士林震荡',
      outcome: f.has('zhou_file_clean') ? 'rewritten' : 'diverged',
    })
  } else if (f.has('henan_tax_hike')) {
    list.push({
      topic: '河南剿饷与饥民之变',
      realHistory: '正史中崇祯在大旱之年强征三饷，把数百万饥民逼入「迎闯王、不纳粮」阵营',
      yourChange: '本局你同样准奏加征河南剿饷，令豫西饥民再度揭竿投贼',
      outcome: 'repeated',
    })
  }

  // 2. 孙传庭与潼关决战 / 彻底剿灭李自成
  if (f.has('li_zicheng_crushed')) {
    list.push({
      topic: '孙传庭秦军与中原彻底平闯',
      realHistory: '正史中孙传庭覆没于郏县，李自成攻占西安建国「大顺」并破宁武关直捣北京',
      yourChange:
        '本局你力排众议托付秦军，先赢潼关大捷、复于隆冬雪夜合围彻底击溃李自成主力——「大顺建国」与闯军围京根本未曾发生！',
      outcome: 'rewritten',
    })
  } else if (f.has('tongguan_victory')) {
    list.push({
      topic: '孙传庭秦军与潼关之战',
      realHistory: '正史中崇祯听信言官连番催战，致孙传庭冒雨出关、秦兵覆没于郏县',
      yourChange: f.has('luoyang_recovered')
        ? '本局你顶住言官准其稳步练兵，不仅赢得潼关大捷，更踏雪克复洛阳改写中原战局'
        : '本局你顶住言官准其稳守练兵，终在潼关正面重创李自成主力',
      outcome: 'rewritten',
    })
  } else if (f.has('tongguan_disaster')) {
    list.push({
      topic: '孙传庭秦军与潼关之战',
      realHistory: '正史中崇祯严旨催战，导致大明最后野战主力秦兵在郏县暴雨中覆灭',
      yourChange: '本局你重蹈历史覆辙，仓促催战令孙传庭秦军在暴雨断粮中惨败',
      outcome: 'repeated',
    })
  }

  // 3. 崇祯十六年京师大疫
  if (f.has('plague_controlled')) {
    list.push({
      topic: '崇祯十六年京师大疫',
      realHistory: '正史中京师鼠疫横行、十室九空，城防京营几乎丧失战斗力',
      yourChange: f.has('intel_plague_deep')
        ? '本局你亲查城南疫源并抄没囤药黑行，零赤字精准封控三处疫栈，保住北京百万军民'
        : '本局你果断封坊施药灭鼠，将致命大疫遏止于爆发之初',
      outcome: 'rewritten',
    })
  } else if (f.has('capital_plague_devastated')) {
    list.push({
      topic: '崇祯十六年京师大疫',
      realHistory: '正史中京师大疫失控，守城兵民死亡枕藉',
      yourChange: '本局你误信顺天府「偶发风寒」之词严禁造谣，重演了京师大疫惨剧',
      outcome: 'repeated',
    })
  }

  // 4. 澳门火炮与山海关 / 宁武关决战
  if (f.has('shanhai_victory') || f.has('liaoxi_grand_victory')) {
    list.push({
      topic: '山海关外大破多尔衮八旗',
      realHistory: '正史中甲申四月吴三桂开山海关降清，多尔衮八旗铁骑长驱直入问鼎中原',
      yourChange: f.has('imperial_cannon_foundry')
        ? '本局你先灭李自成、再凭西洋红夷重炮与秦军关宁合兵痛击多尔衮，彻底粉碎清军入关之梦'
        : '本局你平定中原后举国北顾，在山海关外硬生生打退多尔衮十二万八旗总攻',
      outcome: 'rewritten',
    })
  } else if (f.has('ningwu_victory') || f.has('zhou_yuji_survived')) {
    list.push({
      topic: '宁武关血战与虎将周遇吉',
      realHistory: '正史中崇祯十七年二月周遇吉孤军无援战死宁武关，晋北门户洞开',
      yourChange: f.has('imperial_cannon_foundry')
        ? '本局你提前礼聘澳门洋匠铸造红夷重炮并星夜驰援，不仅保住周遇吉，更轰垮大顺攻城主力'
        : '本局你倾力驰援火药兵马，助周遇吉奇迹生还并挡住闯军锋芒',
      outcome: 'rewritten',
    })
  } else if (f.has('zhou_yuji_martyred')) {
    list.push({
      topic: '宁武关血战与虎将周遇吉',
      realHistory: '正史中周遇吉血战力竭、阖家殉国于宁武关',
      yourChange: '本局中京师援兵未至，忠烈虎将周遇吉终究没能改写殉国悲剧',
      outcome: 'repeated',
    })
  }

  // 5. 东宫南迁与吴三桂山海关
  if (f.has('emperor_sailed_south') || f.has('prince_sent_south')) {
    list.push({
      topic: '甲申南迁大辩与江南留都',
      realHistory: '正史中崇祯顾忌清议不敢拍板南迁，错失两京并立、偏安再造之机',
      yourChange: f.has('emperor_sailed_south')
        ? '本局你早遣东宫并在三月果断启程南渡，完整带走大明中枢与内帑，重塑东晋南宋格局'
        : '本局你明拒暗遣送东宫南下金陵，为大明留住了完整正统与东南财赋',
      outcome: 'rewritten',
    })
  }

  if (f.has('wu_split_relief')) {
    list.push({
      topic: '山海关与吴三桂进退',
      realHistory: '正史中崇祯三月才仓促弃宁远召吴三桂，既未赶回救驾又失关外门户',
      yourChange: '本局你借蜡丸威慑令吴三桂死守山海挡清、同时分遣半数精骑南下勤王，破解两难死局',
      outcome: 'rewritten',
    })
  } else if (f.has('wu_recalled_full')) {
    list.push({
      topic: '山海关与吴三桂进退',
      realHistory: '正史中弃守宁远急调关宁大军入关，令八旗顺势压境山海关',
      yourChange: '本局你同样下令弃宁远全军勤王，辽东门户由此向满清洞开',
      outcome: 'repeated',
    })
  }

  // 6. 最终国运改写
  if (ending.id === 'ending_zhongxing') {
    list.push({
      topic: '甲申三月 · 煤山国运',
      realHistory: '正史中崇祯十七年三月十九日北京城破，崇祯自缢万岁山，明亡清兴',
      yourChange: '本局你以铁血变法与双线大捷彻底抹去煤山悲歌，开启史无前例的「崇祯中兴」新纪元',
      outcome: 'rewritten',
    })
  } else if (ending.id === 'ending_alienated' || ending.id === 'ending_alienated_unrest') {
    list.push({
      topic: '甲申三月 · 煤山国运',
      realHistory: '正史中崇祯死社稷于煤山，明朝国祚终结于北京',
      yourChange: '本局你虽以厂卫高压与燃命铁腕挡住了外敌破城，却也把朝堂与民心逼成孤城死局',
      outcome: 'diverged',
    })
  } else if (ending.triggerOnRedLine) {
    list.push({
      topic: '大明二百七十六年国祚',
      realHistory: '正史中崇祯苦撑至崇祯十七年三月（第 12 季）方告覆灭',
      yourChange: `本局因红线崩盘提前止步于第 ${state.turn} 季，帝国比正史更早倾覆`,
      outcome: 'repeated',
    })
  }

  return list.slice(0, 8)
}

function buildCharacterFates(
  state: GameState,
  ending: EndingRule,
  f: Set<string>,
): CharacterFate[] {
  const fates: CharacterFate[] = []
  const isCollapse = ending.triggerOnRedLine || ending.id === 'ending_meishan_final'
  const isSouth =
    ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming'

  // 0. 洪承畴
  if (f.has('songjin_victory') && !isCollapse) {
    fates.push({
      name: '洪承畴',
      title: '蓟辽总督 · 松锦大捷统帅',
      fate: '松锦一役凭笔架山红夷炮伏击大破八旗，保全十三万关宁虎师，战后晋封「辽国公」，成为大明北疆铁壁，彻底改写了降清污名。',
      tone: 'positive',
    })
  } else if (f.has('hong_survived') && !isCollapse) {
    fates.push({
      name: '洪承畴',
      title: '蓟辽总督 · 兵部尚书',
      fate: '松山危局中奉旨率车营血战断后，硬生生将十万关宁精锐带回宁远，而后统筹九边防务、保住大明辽东元气。',
      tone: 'positive',
    })
  } else if (f.has('songjin_disaster')) {
    fates.push({
      name: '洪承畴',
      title: '前蓟辽总督',
      fate: '笔架山粮绝后兵败松山被俘，大明关外数十年家底一朝丧尽，成为后世史家最痛心的转折点。',
      tone: 'negative',
    })
  }

  // 1. 孙传庭
  if (f.has('luoyang_recovered') && !isCollapse) {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: '潼关破贼后踏雪克复洛阳，甲申之春以不世军功晋封「秦国公」，统领西北新军与屯田事务，成为大明中兴柱石。',
      tone: 'positive',
    })
  } else if (f.has('tongguan_victory') && !isCollapse) {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: '凭你顶住言官所保住的精锐秦军重挫李自成，战后坐镇关中招抚流民、整编边军，挽回了中原半壁大局。',
      tone: 'positive',
    })
  } else if (f.has('tongguan_disaster')) {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: '因朝廷仓促催战陷于郏县暴雨断粮，血战突围后重伤殉阵，大明最后一支能战野战秦兵随之灰飞烟灭。',
      tone: 'negative',
    })
  } else {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: isCollapse
        ? '在渭水残阵闻知京师巨变，仰天长恸三声，率仅存老卒血战至最后一息。'
        : '苦守关中险隘数季，虽未竟全功，终究拖住了大顺主力东进的半壁兵锋。',
      tone: isCollapse ? 'negative' : 'neutral',
    })
  }

  // 2. 周遇吉
  if (f.has('ningwu_victory') && !isCollapse) {
    fates.push({
      name: '周遇吉',
      title: '山西总兵 · 宁武虎将',
      fate: '凭西洋红夷重炮于宁武关轰碎闯军二十万攻城前锋，奇迹生还后兼领三关与京营火器营，威名震彻燕晋。',
      tone: 'positive',
    })
  } else if (f.has('zhou_yuji_martyred')) {
    fates.push({
      name: '周遇吉',
      title: '山西总兵 · 宁武虎将',
      fate: '孤军血战宁武关至火药尽绝，巷战力竭、阖家自焚殉国，临终犹面向紫禁城叩首，朝野闻之无不垂泪。',
      tone: 'negative',
    })
  } else if (f.has('zhou_yuji_survived')) {
    fates.push({
      name: '周遇吉',
      title: '山西总兵 · 宁武虎将',
      fate: isSouth
        ? '亲率残部断后血战运河渡口，护送御驾与六部南渡长江，而后受命镇守淮北第一线。'
        : '在宁武关血战十昼夜得以生还，满身箭创犹屹立城头，成大明边军忠勇标杆。',
      tone: 'positive',
    })
  }

  // 3. 王承恩
  if (ending.id.startsWith('ending_meishan')) {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: '满朝朱紫星散之际，唯有这位白发老内侍披甲执剑相随至万岁山巅，叩首哭毕，自缢于陛下身侧古槐。',
      tone: 'neutral',
    })
  } else if (f.has('eunuch_unchecked') || ending.id === 'ending_alienated') {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: '虽忠心未改，然厂卫扩权尾大不掉，东厂番役横行京师、罗织清流，史笔终将其与魏党同列酷政之戒。',
      tone: 'negative',
    })
  } else if (f.has('zhou_file_clean')) {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: '牢记御前「焚伪页、禁越权」之训，终其一生谨守内廷耳目本分而未酿党狱，晚年以忠慎得善终。',
      tone: 'positive',
    })
  } else {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: isCollapse
        ? '在京师乱局中拼死护卫乾清宫门，最终倒在乱兵刀锋之下。'
        : '始终侍立御前奔走传旨，见证了这十二季春秋每一道惊雷落笔。',
      tone: isCollapse ? 'negative' : 'neutral',
    })
  }

  // 4. 倪元璐 / 周延儒 / 陈演
  if (f.has('ni_premier') && !isCollapse) {
    fates.push({
      name: '倪元璐',
      title: '内阁首辅 · 清流柱石',
      fate: isSouth
        ? '随驾南渡南京重整六部典章，以江南商税与票盐新政为根基，撑起南明新朝半壁财政。'
        : '临危拜相后力推裁冗与理财实务，既不阿谀亦不空谈，史称「崇祯中兴第一贤相」。',
      tone: 'positive',
    })
  }
  if (f.has('raided_zhou')) {
    fates.push({
      name: '周延儒',
      title: '前内阁首辅',
      fate: '在奉天殿当堂剥服抄家后赐死狱中，江南银号暗网被连根震慑，从此朝中再无人敢在太仓账册上公然欺君。',
      tone: 'neutral',
    })
  } else if (f.has('chen_yan_promoted')) {
    fates.push({
      name: '陈演',
      title: '内阁首辅 · 庸滑权臣',
      fate: '执掌文渊阁后大开卖官鬻爵之门，危急时刻却忙着运银藏金，终成天下士民唾骂的误国首辅。',
      tone: 'negative',
    })
  }

  // 5. 吴三桂
  if (f.has('wu_tamed') && !isCollapse && ending.id !== 'ending_meishan_liaodong') {
    fates.push({
      name: '吴三桂',
      title: '辽东总兵 · 关宁统帅',
      fate: '慑于御前盛京蜡丸密档与雷霆威仪，终生未敢心生二志，率关宁铁骑老死于山海关防线，多尔衮始终未能叩开北门。',
      tone: 'positive',
    })
  } else if (ending.id === 'ending_meishan_liaodong') {
    fates.push({
      name: '吴三桂',
      title: '辽东总兵 · 关宁统帅',
      fate: '关宁缺饷失援之际防线崩坏，山海关洞开于八旗铁骑之前，历史再度跌入最残酷的深渊。',
      tone: 'negative',
    })
  }

  // 6. 左良玉 / 李自成
  if (f.has('zuo_warlord_formed')) {
    fates.push({
      name: '左良玉',
      title: '宁南侯 · 湖广军阀',
      fate: '借朝廷封侯之名坐大武昌，坐拥二十万骄兵截留江汉漕粮，成了悬在南京与北京头顶的晚唐藩镇。',
      tone: 'negative',
    })
  }
  if (state.turn >= 6 && !isCollapse) {
    fates.push({
      name: '李自成',
      title: f.has('li_zicheng_crushed') ? '败亡闯首' : '大顺闯王',
      fate: f.has('li_zicheng_crushed')
        ? f.has('chuang_wiped_out')
          ? '崇祯十六年冬主力在豫陕遭孙传庭合围歼灭，残党次年正月在秦巴深山被彻底荡平，一生未能踏入西安与北京一步。'
          : '崇祯十六年冬主力遭孙传庭秦军合围击溃，仅率千余残骑遁入秦巴深山苟延残喘，再无力称帝渡河。'
        : f.has('juyong_grand_victory')
          ? '居庸关中军大帐被红夷炮轰碎后仓皇西遁秦岭，大顺基业一朝瓦解，再难威胁京畿。'
          : isSouth
            ? '虽率军入主残破的燕京，却立刻直面关外八旗重兵与江南明朝水师的南北夹击。'
            : '屡攻北京九门不下、粮草渐竭，被迫退回山西陕西与明军陷入漫长拉锯。',
      tone: f.has('li_zicheng_crushed') || f.has('juyong_grand_victory') ? 'positive' : 'neutral',
    })
  }

  return fates.slice(0, 6)
}

function buildDecadeAftermath(
  state: GameState,
  ending: EndingRule,
  f: Set<string>,
  enactedDecreeNames: string[],
): string {
  const isCollapse = ending.triggerOnRedLine || ending.id === 'ending_meishan_final'
  if (isCollapse) {
    return `【后世三十年余响】燕山故宫易主之后，中原与江南战火又延宕三十余载，生灵涂炭。后世史家翻检崇祯十五年至十七年残档，见你止步于第 ${state.turn} 季、留下一地未竟之志，每每扼腕长叹：若当年太仓早清、民瘼早恤、将帅同心，华夏十七世纪的命运，本未必止步于此。`
  }

  const threads: string[] = []
  if (f.has('decree_sea_trade_active') || f.has('silver_bank_active')) {
    threads.push('开海通商与大明官银票号彻底改写晚明财税血脉，白银与官票信用贯通南北，太仓摆脱了旧式田赋桎梏')
  }
  if (f.has('imperial_cannon_foundry') || f.has('western_cannons_active') || f.has('new_army_active') || f.has('imperial_academy_active')) {
    threads.push('京师西洋炮局、火器讲武堂与新式火器营薪火相传，红夷重炮与线列火铳彻底改写了东亚野战攻防格局')
  }
  if (f.has('bill_land_active') || f.has('salt_reformed') || f.has('commerce_tax_active')) {
    threads.push('清丈隐田、商税钞关与票盐新法虽触怒旧贵，却在十年之内重塑了帝国的近代财政根基')
  }
  if (f.has('amnesty_active') || f.has('grain_reserve_active') || f.has('postwar_amnesty')) {
    threads.push('常平义仓、罢免三饷与招抚屯田之策令数十万流离饥民重归桑梓，中原焦土渐起万里炊烟')
  }

  const decreeNote =
    enactedDecreeNames.length > 0
      ? `你亲手颁行的 ${enactedDecreeNames.length} 道新政诏书在战后持续发酵：`
      : ''

  if (ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming') {
    const extra = threads.length > 0 ? `${threads.join('；')}。` : '江淮防线与江南市舶逐渐稳固，留都六部运转井然。'
    return `【后世三十年 · 金陵再造】崇祯十七年至四十七年，大明于南京留都站稳脚跟。${decreeNote}${extra}长江南北形成长期对峙之势，史称「后明中兴之基」，华夏衣冠与海贸火器在江南绵延生根，静待北伐中原之日。`
  }

  if (ending.id === 'ending_zhongxing_total' || ending.id === 'ending_zhongxing') {
    const extra =
      threads.length > 0
        ? `${threads.join('；')}。`
        : '六部积弊渐除、九边兵制革新，太仓积银逾千万两。'
    return `【后世三十年 · 崇祯新纪】崇祯十七年至四十七年，大明借甲申大捷彻底革除万历以来三十年沉疴。${decreeNote}${extra}中原流寇既平、关外满清又遭重创于山海关外终未能入主中原，十七世纪的东亚大陆由此踏上了一条截然不同的历史航道！`
  }

  const extra = threads.length > 0 ? `${threads.join('；')}。` : '朝野虽仍暗流涌动、旧弊未绝，但终究守住了喘息改革的珍贵窗口。'
  return `【后世三十年 · 帝国余波】崇祯十七年之后的三十载春秋里，大明在伤痕累累中艰难转型。${decreeNote}${extra}甲申之劫虽已熬过，这座古老帝国能否真正脱胎换骨，仍系于后来君臣之手。`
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
    epicQuote: '「十二季春秋尘埃落定，功过是非留待青史评说。」',
    verdictClose: '十二季惊涛骇浪至此收官，功过留待后人评说。',
    shareHook: `我打出了《${ending.title}》结局！`,
  }

  const isAlienated = ending.id === 'ending_alienated' || ending.id === 'ending_alienated_unrest'
  const isZhongxing = ending.id === 'ending_zhongxing' || ending.id === 'ending_zhongxing_total'
  const enactedDecreeNames = state.activeDecrees
    .map((id) => pack.decrees.find((d) => d.id === id)?.name)
    .filter((n): n is string => Boolean(n))

  // 1. 社稷军防 (0..25)
  const frontAvg = (state.frontlines.liaodong + state.frontlines.zhongyuan) / 2
  let milScore = (frontAvg / 100) * 14 + (state.resources.military / 10) * 6
  if (f.has('tongguan_victory')) milScore += 2
  if (f.has('li_zicheng_crushed')) milScore += 2
  if (f.has('ningwu_victory') || f.has('ningwu_held') || f.has('shanhai_victory') || f.has('shanhai_held')) milScore += 2
  if (f.has('juyong_grand_victory') || f.has('liaoxi_grand_victory')) milScore += 2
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
  if (f.has('eunuch_unchecked')) authScore -= 4
  if (isAlienated) authScore -= 4
  const authorityDim: DimensionScore = {
    key: 'authority',
    label: '乾纲驭臣',
    score: clampScore(authScore, 0, 20),
    max: 20,
    comment:
      !isZhongxing && (f.has('eunuch_unchecked') || isAlienated)
        ? '厂卫专权清洗文官，朝堂离心人人自危'
        : ending.triggerOnRedLine
          ? '社稷中道倾覆，朝纲终难挽回大局'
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
  if (f.has('zhou_file_tainted') && f.has('intel_wu_unverified')) insScore -= 2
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

  const rawDims = [militaryDim, economyDim, stabilityDim, authorityDim, insightDim]
  let calibrated = rawDims.reduce((sum, d) => sum + d.score, 0)

  if (ending.triggerOnRedLine) {
    calibrated = Math.min(calibrated, Math.round(18 + (state.turn / pack.config.maxTurns) * 34))
  } else if (isZhongxing) {
    calibrated = Math.max(84, Math.min(100, calibrated + 3))
  } else if (ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming') {
    calibrated = Math.max(68, Math.min(89, calibrated))
  } else if (ending.id === 'ending_bitter_stand') {
    calibrated = Math.max(58, Math.min(78, calibrated))
  } else if (ending.id === 'ending_warlords' || ending.id === 'ending_warlords_mutinous') {
    calibrated = Math.max(52, Math.min(73, calibrated))
  } else if (ending.id === 'ending_puppet_final' || isAlienated) {
    calibrated = Math.max(46, Math.min(68, calibrated))
  } else if (ending.id === 'ending_meishan_final') {
    calibrated = Math.min(54, calibrated)
  }

  const targetTotal = clampScore(calibrated, 5, 100)
  const dimensions = alignDimensionsToTarget(rawDims, targetTotal)
  const totalScore = dimensions.reduce((sum, d) => sum + d.score, 0)
  const { grade, label: gradeLabel } = getGradeFromScore(totalScore)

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
  if (f.has('li_zicheng_crushed')) milestones.push({ label: '彻底剿灭李自成主力', tone: 'positive' })
  if (f.has('shanhai_victory')) milestones.push({ label: '红夷炮驰援 · 山海破清', tone: 'positive' })
  if (f.has('liaoxi_grand_victory')) milestones.push({ label: '辽西决战大破多尔衮', tone: 'positive' })
  if (f.has('ningwu_victory')) milestones.push({ label: '红夷炮驰援 · 宁武大捷', tone: 'positive' })
  if (f.has('juyong_grand_victory')) milestones.push({ label: '居庸关击溃大顺主力', tone: 'positive' })
  if (f.has('emperor_sailed_south')) milestones.push({ label: '甲申三月 · 衣冠南渡', tone: 'neutral' })

  const topMilestones = milestones.slice(0, 6)
  const turnSummaries = buildTurnSummaries(state, pack)
  const reignChapters = buildReignChapters(state, pack, f, enactedDecreeNames)
  const historyRewrites = buildHistoryRewrites(state, ending, f)
  const characterFates = buildCharacterFates(state, ending, f)
  const decadeAftermath = buildDecadeAftermath(state, ending, f, enactedDecreeNames)

  // Full Ming Shi Taishigong Eulogy
  const arcLines: string[] = []
  if (f.has('zhou_file_clean') && f.has('raided_zhou')) {
    arcLines.push('帝即位于太仓迷雾之中，独具慧眼焚毁东厂伪页，以铁证拿办首辅，先立朝纲之威')
  } else if (f.has('zhou_file_tainted') && f.has('eunuch_unchecked')) {
    arcLines.push('帝初年偏信东厂刑讯伪供，复又虚相揽权，致厂卫坐大而满朝清流寒心')
  } else if (f.has('henan_tax_hike')) {
    arcLines.push('帝于大旱之岁仍准加征河南剿饷，终将中原百万饥民尽数推向流寇')
  } else if (f.has('intel_henan_deep')) {
    arcLines.push('帝微服雪夜暗查私粮黑账，不听纸面粉饰而直击京师贪墨积弊')
  }

  if (f.has('li_zicheng_crushed')) {
    arcLines.push('复能力排众议托付孙传庭秦兵，先捷潼关、再于隆冬合围彻底击溃李自成主力，永绝中原闯患')
  } else if (f.has('tongguan_victory')) {
    arcLines.push('复能力排众议保住孙传庭秦兵，使潼关一役转败为胜')
  } else if (f.has('tongguan_disaster')) {
    arcLines.push('又轻信言官空谈严旨催战，致使秦兵覆于郏县暴雨，中原门户大开')
  }

  if (f.has('capital_plague_devastated')) {
    arcLines.push('及至盛夏恶疫暗涌，犹信顺天府粉饰太平，终酿京畿十室九空之惨祸')
  } else if (f.has('plague_controlled')) {
    arcLines.push('盛夏恶疫初萌即果断封坊施药，保住京师百万军民元气')
  }

  if (f.has('liaoxi_grand_victory') || f.has('shanhai_victory')) {
    arcLines.push('更于中原底定之后集全国精兵与红夷重炮陈兵关外，一举大破多尔衮八旗主力于山海之外')
  } else if (f.has('imperial_cannon_foundry') && f.has('ningwu_victory')) {
    arcLines.push('更顶住守旧清议开炉铸造西洋红夷重炮，星夜驰援宁武关保住虎将周遇吉')
  } else if (state.resources.sanity <= 40) {
    arcLines.push('虽屡挫强敌于城下，然连夜燃命、猜忌日深，终耗尽君臣最后一分情义')
  } else if (f.has('prince_sent_south')) {
    arcLines.push('尤于山雨欲来之际密遣东宫南下金陵，以断腕之智为大明暗留江左薪火')
  }

  if (enactedDecreeNames.length > 0) {
    arcLines.push(`任内力行${enactedDecreeNames.map((n) => `《${n}》`).join('、')}等新政，改易晚明积弊`)
  }

  const historianVerdict =
    arcLines.length > 0
      ? `《明史 · 思宗本纪》太史公赞曰：${arcLines.join('；')}。${meta.verdictClose}`
      : `《明史 · 思宗本纪》太史公赞曰：历时 ${state.turn} 季血火风霜，${meta.verdictClose}`

  const archetype = getCompassArchetype(state.compass.central, state.compass.pragmatic)

  const turnByTurnLines = turnSummaries
    .map((ts) => `· 第 ${ts.turn} 季（${ts.dateLabel} · ${ts.seasonTitle}）：${ts.compactLine}`)
    .join('\n')

  const rewriteLines = historyRewrites
    .map((rw) => {
      const icon = rw.outcome === 'rewritten' ? '✦ 改写正史' : rw.outcome === 'diverged' ? '◈ 历史异变' : '✕ 重蹈覆辙'
      return `${icon}【${rw.topic}】正史：${rw.realHistory} → 本局：${rw.yourChange}`
    })
    .join('\n')

  const fateHighlights = characterFates
    .map((cf) => `· ${cf.name}（${cf.title}）：${cf.fate}`)
    .join('\n')

  const decreeLine =
    enactedDecreeNames.length > 0
      ? `📜 御颁大政（${enactedDecreeNames.length} 道）：${enactedDecreeNames.map((n) => `《${n}》`).join(' ')}`
      : `📜 御颁大政：未颁新法，谨守旧章`

  const shareText = [
    `【《帝国拯救计划 · 大明崇祯》甲申终局本纪】`,
    `${meta.epicQuote}`,
    ``,
    `🏆 结局：${ending.title}（${grade} 级 · ${totalScore}/100 分）`,
    `👑 青史谥号：${meta.posthumousTitle}｜${archetype.title}`,
    `📊 五维政绩：军防 ${dimensions[0].score}/${dimensions[0].max} · 理财 ${dimensions[1].score}/${dimensions[1].max} · 民心 ${dimensions[2].score}/${dimensions[2].max} · 驭臣 ${dimensions[3].score}/${dimensions[3].max} · 明察 ${dimensions[4].score}/${dimensions[4].max}`,
    `🗺️ 终局国势：撑过第 ${state.turn}/${pack.config.maxTurns} 季｜辽东 ${state.frontlines.liaodong}% / 中原 ${state.frontlines.zhongyuan}%｜太仓 ${state.resources.budget}｜贪墨 ${pack.config.initialState.corruption}%→${state.corruption}%`,
    decreeLine,
    ``,
    `📖 逐季大事纪（第 1 季～第 ${state.turn} 季全记录）：`,
    turnByTurnLines,
    ``,
    `⚔️ 改写正史对照（你改了什么）：`,
    rewriteLines,
    ``,
    `👥 群臣与天下归宿：`,
    fateHighlights,
    ``,
    `🏛️ ${decadeAftermath}`,
    `✍️ ${historianVerdict}`,
    `👉 手机/电脑免安装开局：https://wangwei-ying.github.io/empire-rescue-plan/`,
  ].join('\n')

  return {
    totalScore,
    grade,
    gradeLabel,
    posthumousTitle: meta.posthumousTitle,
    epicQuote: meta.epicQuote,
    shareHook: meta.shareHook,
    groupId: meta.groupId,
    dimensions,
    milestones: topMilestones,
    enactedDecreeNames,
    turnSummaries,
    reignChapters,
    historyRewrites,
    characterFates,
    decadeAftermath,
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
