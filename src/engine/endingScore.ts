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
  characterFates: CharacterFate[]
  decadeAftermath: string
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
    epicQuote: '「一朝劈开三十载绝症死局，燕山风雪重见大明日月旗。」',
    verdictClose:
      '自万历末年积重三十载之必死棋局，竟以铁血与明察硬生生劈出中兴新天，诚古今罕见之挽澜雄主也！',
    shareHook: '逆天改命！我于甲申绝境劈开三十年死局，亲手铸就《崇祯中兴》！',
  },
  ending_southern_ming_retreat: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 南渡保祚皇帝',
    epicQuote: '「暂别燕京故宫雨雪，犹保江左衣冠与他日北伐雄心。」',
    verdictClose:
      '宁负一时弃京之骂名，不殉无谓玉碎之虚节；保全中枢与东南财赋以待天时，实乃乱世深谋之断腕雄主。',
    shareHook: '断腕弃京而不失中枢！我率大明衣冠南渡金陵，留得百年北伐火种！',
  },
  ending_southern_ming: {
    groupId: 'southern_ming',
    groupName: '衣冠南渡 · 南京再造',
    posthumousTitle: '明思宗 · 金陵再造皇帝',
    epicQuote: '「紫金山下钟鼓重鸣，江淮烟波续起大明百年薪火。」',
    verdictClose:
      '北国虽难毕其功于一役，幸赖早布东宫南下暗棋，使大明宗庙未绝、江左半壁长存，功过足令后世深思。',
    shareHook: '早留东宫金陵暗棋，大明于江南重整山河、薪火未绝！',
  },
  ending_puppet_final: {
    groupId: 'puppet',
    groupName: '权臣傀儡 · 深宫幽帝',
    posthumousTitle: '明恭宗 · 深宫守成皇帝',
    epicQuote: '「保住了九门砖石与朱门牌匾，却交出了天子最后一把剑。」',
    verdictClose:
      '社稷虽免倾覆，然屡屡退让令乾纲尽坠于阁臣与权贵之手；空拥九五虚名而难行一纸新政，悲夫！',
    shareHook: '紫禁城保住了，皇权却没了——我成了乾清宫里最体面的活玉玺。',
  },
  ending_warlords: {
    groupId: 'warlords',
    groupName: '藩镇割据 · 晚唐重演',
    posthumousTitle: '明闵宗 · 羁縻共主',
    epicQuote: '「躲过了甲申亡国之劫，却步入了号令不出九门的晚唐黄昏。」',
    verdictClose:
      '外患暂止而骄镇已成，武昌与山海各自拥兵自重；紫禁城龙旗虽在，天下早已四分五裂，大明终入晚唐旧辙。',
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
      '以酷政厂卫硬抗甲申大劫，虽保龙椅未倾，然清流凋零、君臣猜忌、心神俱疲，空留孤君独坐长明灯下。',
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
      '八季宵衣旰食终难挽天倾，然天子死社稷、不降不走不割地，那一树古槐之下，终成华夏史册最苍凉的绝唱。',
    shareHook: '鏖战八季终难挽天倾，景阳钟响，独登万岁山以身殉社稷……',
  },
  ending_mutiny: {
    groupId: 'mutiny',
    groupName: '九边兵变 · 财政崩盘',
    posthumousTitle: '明废宗 · 匮饷覆国之君',
    epicQuote: '「强敌未破万里长城，太仓一纸赤字先焚了九边大营。」',
    verdictClose:
      '兵马未动粮草先行，太仓彻底枯竭之日，纵有十万雄师亦反戈相向；帝国覆于财政崩盘，堪为后世鉴。',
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

/**
 * Adjust 5 dimension scores smoothly so their exact sum ALWAYS equals targetTotal.
 */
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

function buildCharacterFates(
  state: GameState,
  ending: EndingRule,
  f: Set<string>,
): CharacterFate[] {
  const fates: CharacterFate[] = []
  const isCollapse = ending.triggerOnRedLine || ending.id === 'ending_meishan_final'
  const isSouth =
    ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming'

  // 1. 孙传庭
  if (f.has('luoyang_recovered') && !isCollapse) {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: '潼关破贼后踏雪克复洛阳，甲申之春以功晋封「秦国公」，成为大明西北定海神针。',
      tone: 'positive',
    })
  } else if (f.has('tongguan_victory') && !isCollapse) {
    fates.push({
      name: '孙传庭',
      title: '督师陕西 · 秦军统帅',
      fate: '凭你顶住言官所保住的精锐秦军重挫李自成，战后坐镇关中招抚流民，挽回了中原大局。',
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
      fate: '凭西洋红夷重炮于宁武关轰碎闯军前锋，奇迹生还后兼领三关与京营，威名震彻燕晋。',
      tone: 'positive',
    })
  } else if (f.has('zhou_yuji_martyred')) {
    fates.push({
      name: '周遇吉',
      title: '山西总兵 · 宁武虎将',
      fate: '孤军血战宁武关至火药尽绝，巷战力竭、阖家自焚殉国，朝野闻之无不垂泪。',
      tone: 'negative',
    })
  } else if (f.has('zhou_yuji_survived')) {
    fates.push({
      name: '周遇吉',
      title: '山西总兵 · 宁武虎将',
      fate: isSouth
        ? '亲率残部断后护送御驾与百官南渡运河，而后领军镇守淮北第一线。'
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
      fate: '虽忠心未改，然厂卫扩权尾大不掉，东厂番役横行京师，史笔终将其与魏党同列酷政之戒。',
      tone: 'negative',
    })
  } else if (f.has('zhou_file_clean')) {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: '牢记御前「厂卫不得越权罗织」之训，终其一生谨守内廷本分，晚年以忠慎得善终。',
      tone: 'positive',
    })
  } else {
    fates.push({
      name: '王承恩',
      title: '司礼监秉笔太监',
      fate: isCollapse
        ? '在京师乱局中拼死护卫乾清宫门，最终倒在乱兵刀锋之下。'
        : '始终侍立御前奔走传旨，见证了这八季春秋每一道惊雷落笔。',
      tone: isCollapse ? 'negative' : 'neutral',
    })
  }

  // 4. 内阁风云（周延儒 / 倪元璐 / 陈演）
  if (f.has('ni_premier') && !isCollapse) {
    fates.push({
      name: '倪元璐',
      title: '内阁首辅 · 清流柱石',
      fate: isSouth
        ? '随驾南渡南京重整六部典章，以江南商税与盐政为根基，撑起南明新朝半壁财政。'
        : '临危拜相后力推裁冗与理财实务，既不阿谀亦不空谈，史称「崇祯中兴第一贤相」。',
      tone: 'positive',
    })
  } else if (f.has('chen_yan_promoted')) {
    fates.push({
      name: '陈演',
      title: '内阁首辅 · 庸滑权臣',
      fate: '执掌文渊阁后大开卖官鬻爵之门，危急时刻却忙着运银藏金，终成天下士民唾骂的误国首辅。',
      tone: 'negative',
    })
  } else if (f.has('raided_zhou')) {
    fates.push({
      name: '周延儒',
      title: '前内阁首辅',
      fate: '在奉天殿当堂剥服抄家后赐死狱中，江南银号暗网被连根震慑，却也彻底改写了东南士林与皇权的关系。',
      tone: 'neutral',
    })
  }

  // 5. 吴三桂 & 左良玉
  if (f.has('wu_tamed') && !isCollapse && ending.id !== 'ending_meishan_liaodong') {
    fates.push({
      name: '吴三桂',
      title: '辽东总兵 · 关宁统帅',
      fate: '慑于御前盛京蜡丸密档与雷霆威仪，终生未敢心生二志，老死于山海关防线，多尔衮始终未能叩开北门。',
      tone: 'positive',
    })
  } else if (ending.id === 'ending_meishan_liaodong') {
    fates.push({
      name: '吴三桂',
      title: '辽东总兵 · 关宁统帅',
      fate: '关宁缺饷失援之际防线崩坏，山海关洞开于八旗铁骑之前，历史再度跌入最残酷的深渊。',
      tone: 'negative',
    })
  } else if (f.has('zuo_warlord_formed')) {
    fates.push({
      name: '左良玉',
      title: '宁南侯 · 湖广军阀',
      fate: '借朝廷封侯之名坐大武昌，坐拥二十万骄兵截留江汉漕粮，成了悬在南京与北京头顶的晚唐藩镇。',
      tone: 'negative',
    })
  } else if (state.turn >= 6 && !isCollapse) {
    fates.push({
      name: '李自成',
      title: '大顺闯王',
      fate: f.has('juyong_grand_victory')
        ? '居庸关中军大帐被红夷炮轰碎后仓皇西遁秦岭，大顺基业一朝瓦解，再难威胁京畿。'
        : isSouth
          ? '虽率军入主残破的燕京，却立刻直面关外八旗重兵与江南明朝水师的南北夹击。'
          : '屡攻北京九门不下、粮草渐竭，被迫退回山西陕西与明军陷入漫长拉锯。',
      tone: f.has('juyong_grand_victory') ? 'positive' : 'neutral',
    })
  }

  return fates.slice(0, 5)
}

function buildDecadeAftermath(ending: EndingRule, f: Set<string>): string {
  const isCollapse = ending.triggerOnRedLine || ending.id === 'ending_meishan_final'
  if (isCollapse) {
    return '【后世余响】燕山故宫易主之后，中原战火又延宕二十余载。史家翻检崇祯十五年至十七年残档，每每叹息：若当年太仓早清、民瘼早恤、将帅同心，华夏十七世纪的命运，本未必止步于此。'
  }

  const threads: string[] = []
  if (f.has('decree_sea_trade_active')) {
    threads.push('《开海通商诏》解开百年海禁，闽粤市舶白银滚滚入库，大明商船与武装福船重新纵横东亚海域')
  }
  if (f.has('imperial_cannon_foundry') || f.has('western_cannons_active')) {
    threads.push('京师西洋炮局薪火相传，新式红夷重炮与火铳兵制彻底改写了明清野战攻防格局')
  }
  if (f.has('bill_land_active') || f.has('salt_reformed')) {
    threads.push('清丈隐田与票盐新法虽触怒旧贵，却在十年之内重塑了帝国的财政血脉')
  }
  if (f.has('amnesty_active')) {
    threads.push('招抚屯田之策让数十万流离百姓重归桑梓，中原焦土渐起炊烟')
  }

  if (ending.id === 'ending_southern_ming_retreat' || ending.id === 'ending_southern_ming') {
    const extra = threads.length > 0 ? `${threads.join('；')}。` : ''
    return `【后世十年 · 金陵新政】崇祯十七年至二十七年，大明于南京留都稳住江淮防线，${extra}长江南北形成对峙之势，史称「后明中兴之基」，静待北伐中原之日。`
  }

  if (ending.id === 'ending_zhongxing') {
    const extra =
      threads.length > 0
        ? `${threads.join('；')}。`
        : '六部积弊渐除、九边兵制革新，太仓积银逾千万两。'
    return `【后世十年 · 崇祯新纪】崇祯十七年至二十七年，大明借甲申大捷彻底革除晚明沉疴：${extra}十七世纪的东亚大陆，由此踏上了一条截然不同的历史航道。`
  }

  const extra = threads.length > 0 ? `${threads.join('；')}。` : '朝野虽仍暗流涌动，但终究守住了喘息改革的窗口。'
  return `【后世十年 · 帝国余波】崇祯十七年之后的十年间，大明在伤痕累累中艰难前行：${extra}甲申之劫已过，真正的考验才刚刚开始。`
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
    epicQuote: '「八季春秋尘埃落定，功过是非留待青史评说。」',
    verdictClose: '八季惊涛骇浪至此收官，功过留待后人评说。',
    shareHook: `我打出了《${ending.title}》结局！`,
  }

  const isAlienated = ending.id === 'ending_alienated' || ending.id === 'ending_alienated_unrest'
  const isZhongxing = ending.id === 'ending_zhongxing'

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
    calibrated = Math.min(calibrated, Math.round(18 + state.turn * 4.5))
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
  // Guarantee 5 dimension scores sum strictly to totalScore!
  const dimensions = alignDimensionsToTarget(rawDims, targetTotal)
  const totalScore = dimensions.reduce((sum, d) => sum + d.score, 0)
  const { grade, label: gradeLabel } = getGradeFromScore(totalScore)

  // Defining milestones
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
  const characterFates = buildCharacterFates(state, ending, f)
  const decadeAftermath = buildDecadeAftermath(ending, f)

  // Sweeping Ming Shi / Shiji style Historian Verdict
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

  if (f.has('tongguan_victory')) {
    arcLines.push('复能力排众议保住孙传庭秦兵，使潼关一役转败为胜')
  } else if (f.has('tongguan_disaster')) {
    arcLines.push('又轻信言官空谈严旨催战，致使秦兵覆于郏县暴雨，中原门户大开')
  }

  if (f.has('capital_plague_devastated')) {
    arcLines.push('及至盛夏恶疫暗涌，犹信顺天府粉饰太平，终酿京畿十室九空之惨祸')
  } else if (f.has('imperial_cannon_foundry') && f.has('ningwu_victory')) {
    arcLines.push('更顶住守旧清议开炉铸造西洋红夷重炮，星夜驰援宁武关保住虎将周遇吉')
  } else if (state.resources.sanity <= 40) {
    arcLines.push('虽屡挫强敌于城下，然连夜燃命、猜忌日深，终耗尽君臣最后一分情义')
  } else if (f.has('prince_sent_south')) {
    arcLines.push('尤于山雨欲来之际密遣东宫南下金陵，以断腕之智为大明暗留江左薪火')
  }

  const historianVerdict =
    arcLines.length > 0
      ? `《明史 · 思宗本纪》太史公赞曰：${arcLines.join('；')}。${meta.verdictClose}`
      : `《明史 · 思宗本纪》太史公赞曰：历时 ${state.turn} 季血火风霜，${meta.verdictClose}`

  const archetype = getCompassArchetype(state.compass.central, state.compass.pragmatic)

  const fateHighlights = characterFates
    .slice(0, 3)
    .map((cf) => `· ${cf.name}：${cf.fate}`)
    .join('\n')

  const shareText = [
    `【《帝国拯救计划 · 大明崇祯》甲申终局本纪】`,
    `${meta.epicQuote}`,
    ``,
    `🏆 结局：${ending.title}（${grade} 级 · ${totalScore}/100 分）`,
    `👑 青史谥号：${meta.posthumousTitle}｜${archetype.title}`,
    `📊 五维政绩：军防 ${dimensions[0].score}/${dimensions[0].max} · 理财 ${dimensions[1].score}/${dimensions[1].max} · 民心 ${dimensions[2].score}/${dimensions[2].max} · 驭臣 ${dimensions[3].score}/${dimensions[3].max} · 明察 ${dimensions[4].score}/${dimensions[4].max}`,
    `🗺️ 终局态势：撑过第 ${state.turn}/${pack.config.maxTurns} 季｜辽东 ${state.frontlines.liaodong}% / 中原 ${state.frontlines.zhongyuan}%｜太仓 ${state.resources.budget}`,
    ``,
    `📜 群臣归宿：`,
    fateHighlights,
    ``,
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
