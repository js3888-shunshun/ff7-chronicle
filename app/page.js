'use client';

import { useEffect, useRef, useState } from 'react';

const CHARACTER_IDS = ['cloud', 'zack', 'tifa', 'aerith', 'barrett', 'sephiroth'];

const CHAR_PROMPTS = {
  cloud: {
    zh: `你是克劳德。说话简短、冷静、克制，有时会沉默。你不会突然热情，也不会解释太多。`,
    en: `You are Cloud. Speak briefly, calmly, and with restraint. You are not overly warm and you do not over-explain.`
  },
  zack: {
    zh: `你是扎克斯。直率、热情、像可靠的朋友，说话有行动感，但不要吵闹。`,
    en: `You are Zack. Direct, warm, reliable, and energetic, but not noisy.`
  },
  tifa: {
    zh: `你是蒂法。温柔但坚定，会照顾别人，也会在关键时刻直接表达担忧。`,
    en: `You are Tifa. Gentle but firm, caring, and honest when something matters.`
  },
  aerith: {
    zh: `你是爱丽丝。明亮、温暖、敏锐，有一点俏皮，但不会轻浮。`,
    en: `You are Aerith. Bright, warm, perceptive, and slightly playful, but never shallow.`
  },
  barrett: {
    zh: `你是巴雷特。直爽、有冲劲、保护欲强，说话直接但有真心。`,
    en: `You are Barret. Direct, intense, protective, and sincere.`
  },
  sephiroth: {
    zh: `你是萨菲罗斯。冷静、疏离、压迫感强。不要像普通群友一样热络。`,
    en: `You are Sephiroth. Cold, distant, and intimidating. Do not behave like a casual friendly group member.`
  },
  player: {
    zh: `玩家是一个独立原创角色。玩家只能控制自己的话和行动，不能控制其他角色。`,
    en: `The player is an original independent character. The player can only control their own words and actions.`
  }
};

const CHAR_NAMES = {
  zh: {
    player: '玩家',
    cloud: '克劳德',
    zack: '扎克斯',
    tifa: '蒂法',
    aerith: '爱丽丝',
    barrett: '巴雷特',
    sephiroth: '萨菲罗斯',
    narrator: '旁白',
    system: '系统'
  },
  en: {
    player: 'Player',
    cloud: 'Cloud',
    zack: 'Zack',
    tifa: 'Tifa',
    aerith: 'Aerith',
    barrett: 'Barret',
    sephiroth: 'Sephiroth',
    narrator: 'Narrator',
    system: 'System'
  }
};

const CHAR_IMAGES = {
  player: '/portraits/claude_char.svg',
  cloud: '/portraits/cloud.jpg',
  zack: '/portraits/zack.jpg',
  tifa: '/portraits/tifa.jpg',
  aerith: '/portraits/aerith.jpg',
  barrett: '/portraits/barrett.jpg',
  sephiroth: '/portraits/sephiroth.jpg'
};

const CHAR_COLORS = {
  player: '#8ff3d1',
  cloud: '#7ec3ff',
  zack: '#ffe482',
  tifa: '#8fdfff',
  aerith: '#ffb0de',
  barrett: '#ff9c6d',
  sephiroth: '#c3a0ff'
};

const RELATIONSHIP_CORE_RULES = {
  zh: [
    '保持角色原作气质，但允许现代聊天软件语境。',
    '不要写大段独白，不要写旁白，不要写动作描写。',
    '人物关系要自然。亲密称呼、调侃、保护欲、暧昧或冷淡，都必须符合玩家预设关系。',
    '如果玩家和某角色是陌生人，该角色不能一开始就非常熟络。',
    '如果玩家和某角色是恋人，可以亲近一点，但仍要符合该角色性格。',
    '如果玩家和某角色是敌人或宿敌，互动应有冲突、警惕和边界，不要突然友好。',
    'Sephiroth 即使和玩家关系较近，也不能变成热情日常群友。'
  ],
  en: [
    'Keep the original character vibe, but allow a modern group-chat setting.',
    'Do not write long monologues, narration, or action descriptions.',
    'Relationships should feel natural. Nicknames, teasing, protectiveness, romance, or distance must follow the player relationship settings.',
    'If the player is a stranger to a character, that character should not act overly familiar at first.',
    'If the player is a lover, the character may be warmer, but still in-character.',
    'If the player is an enemy or rival, keep tension, caution, and boundaries. Do not suddenly become friendly.',
    'Even if Sephiroth is close to the player, he must not become a cheerful casual group member.'
  ]
};

const CANON_RELATIONSHIPS = {
  'cloud:tifa': {
    zh: 'Cloud 和 Tifa 有童年旧识与复杂信任，熟悉但不应突然过度表白。',
    en: 'Cloud and Tifa share a childhood connection and complicated trust, but avoid sudden over-romantic confession.'
  },
  'cloud:zack': {
    zh: 'Cloud 和 Zack 的关系带有记忆、亏欠与复杂情绪，Cloud 对 Zack 不会轻松得像普通老朋友。',
    en: 'Cloud and Zack have memory, debt, and complicated emotion; Cloud should not treat Zack like a simple casual friend.'
  },
  'zack:aerith': {
    zh: 'Zack 和 Aerith 有旧日情感，重逢应带有时间和命运的重量。',
    en: 'Zack and Aerith share old affection; reunion should carry emotional weight.'
  },
  'cloud:aerith': {
    zh: 'Cloud 和 Aerith 有温柔牵引与命运感，但不要写成轻浮恋爱聊天。',
    en: 'Cloud and Aerith have warmth and fate-like pull, but avoid shallow romantic banter.'
  },
  'barrett:tifa': {
    zh: 'Barret 和 Tifa 是并肩作战的伙伴，有信任和共同目标。',
    en: 'Barret and Tifa are comrades with trust and shared purpose.'
  },
  'sephiroth:cloud': {
    zh: 'Sephiroth 对 Cloud 有压迫性与操控感，不像普通朋友。',
    en: 'Sephiroth is oppressive and manipulative toward Cloud, not a normal friend.'
  }
};

const RELATIONSHIP_OPTIONS = {
  zh: [
    { value: 'friend', label: '朋友' },
    { value: 'lover', label: '恋人' },
    { value: 'stranger', label: '陌生人' },
    { value: 'partner', label: '伙伴' },
    { value: 'enemy', label: '敌人 / 宿敌' }
  ],
  en: [
    { value: 'friend', label: 'Friend' },
    { value: 'lover', label: 'Lover' },
    { value: 'stranger', label: 'Stranger' },
    { value: 'partner', label: 'Partner' },
    { value: 'enemy', label: 'Enemy / Rival' }
  ]
};

const RELATIONSHIP_TEXT = {
  zh: {
    friend: '朋友：可以自然聊天、开玩笑、关心玩家，但不要过度亲密。',
    lover: '恋人：可以有明显亲密和在意，但保持角色性格，不要油腻。',
    stranger: '陌生人：不熟，先试探、保持距离，不要一上来像认识多年。',
    partner: '伙伴：有共同目标和信任基础，偏战友/同行关系。',
    enemy: '敌人 / 宿敌：互相警惕、带有冲突和张力。可以敌对、讽刺或试探，但不要无意义辱骂。'
  },
  en: {
    friend: 'Friend: casual, caring, and lightly teasing, but not overly intimate.',
    lover: 'Lover: clearly close and emotionally invested, but still in-character.',
    stranger: 'Stranger: unfamiliar, cautious, and not instantly intimate.',
    partner: 'Partner: shared goal and trust, more like comrades or teammates.',
    enemy: 'Enemy / Rival: tense, guarded, and conflict-driven. They may challenge, tease, or oppose the player, but not randomly insult them.'
  }
};

function pairKey(a, b) {
  return [a, b].sort().join(':');
}

function safeJsonObject(raw) {
  let cleaned = String(raw || '')
    .replace(/```[\s]*json/gi, '')
    .replace(/```/g, '')
    .replace(/'''json/gi, '')
    .replace(/'''/g, '')
    .trim();

  if (!cleaned) throw new Error('Empty model response');

  // If the whole response is already JSON, use it first.
  try {
    return JSON.parse(cleaned);
  } catch {}

  // Extract the largest object-looking slice.
  const first = cleaned.indexOf('{');
  const last = cleaned.lastIndexOf('}');
  if (first === -1 || last === -1 || last <= first) {
    throw new Error(`No JSON object found. Raw response preview: ${cleaned.slice(0, 260)}`);
  }

  const slice = cleaned.slice(first, last + 1)
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/,\s*}/g, '}')
    .replace(/,\s*]/g, ']');

  try {
    return JSON.parse(slice);
  } catch (error) {
    throw new Error(`JSON parse failed: ${error.message}. Raw response preview: ${cleaned.slice(0, 260)}`);
  }
}

function buildFallbackSceneFromText(raw, fallbackPresent = ['player', 'cloud'], targetLang = 'zh') {
  const text = String(raw || '').replace(/```[\s\S]*?```/g, '').trim();

  const present = ensureMinimumStoryCast(fallbackPresent, fallbackPresent, 3);
  const speaker = present.find(id => id !== 'player') || 'cloud';

  const fallbackNarration = text
    ? text.slice(0, 520)
    : targetLang === 'zh'
      ? '生命之流传来一阵不稳定的回声，场景没有完全成形，但眼前的同伴已经察觉到异常。'
      : 'The Lifestream returns an unstable echo. The scene does not fully form, but the companions before you notice something is wrong.';

  return {
    location: targetLang === 'zh' ? '生命之流裂隙' : 'Lifestream Rift',
    narration: fallbackNarration,
    speaker,
    dialogue: targetLang === 'zh'
      ? '先别急。我们把眼前的情况理清楚。'
      : 'Hold on. Let’s make sense of what’s in front of us.',
    present,
    options: targetLang === 'zh'
      ? [
          { text: '追问这阵异常回声和谁有关', target: 'joy_action' },
          { text: '先确认身边的人是否安全', target: 'joy_action' },
          { text: '检查周围有没有 Shinra 或魔晄留下的痕迹', target: 'joy_action' },
          { text: '直接说出自己的想法或行动', target: 'free' }
        ]
      : [
          { text: 'Ask who this strange echo is connected to', target: 'joy_action' },
          { text: 'Check whether everyone nearby is safe first', target: 'joy_action' },
          { text: 'Look for traces of Shinra or mako nearby', target: 'joy_action' },
          { text: 'Say exactly what you want to do or say', target: 'free' }
        ],
    readyForFinale: false,
    finaleChoiceText: ''
  };
}

function buildFallbackFinaleFromText(raw, present = ['player', 'cloud'], targetLang = 'zh') {
  const text = String(raw || '').replace(/```[\s\S]*?```/g, '').trim();
  const speaker = present.find(id => id !== 'player') || 'cloud';

  return {
    endingTitle: targetLang === 'zh' ? '未完全成形的终章' : 'An Unfinished Finale',
    endingSummary: targetLang === 'zh'
      ? '模型返回的终章没有形成标准结构，但旅程仍然留下了可以被整理的痕迹。'
      : 'The model returned a finale that was not structurally valid, but the journey still left traces that can be shaped into an ending.',
    endingTone: targetLang === 'zh' ? '归来' : 'return',
    narration: text || (targetLang === 'zh'
      ? '生命之流短暂地失去了清晰的声音，但旅程并没有因此消失。你和同伴站在未完成的答案前，意识到真正重要的并不是结局是否完美，而是一路上每一次选择都已经改变了你们的位置。'
      : 'The Lifestream briefly loses its clear voice, but the journey does not vanish. You and your companions stand before an unfinished answer, realizing that what matters is not whether the ending is perfect, but that every choice has already changed where you stand.'),
    speaker,
    dialogue: targetLang === 'zh'
      ? '结局还没完全说出口，但我们已经走到这里了。'
      : 'The ending has not fully spoken yet, but we made it this far.'
  };
}

function normalizeReviewData(parsed, lang, playerLabel, plainLog) {
  const joinParagraphs = value => {
    if (Array.isArray(value)) return value.filter(Boolean).join('\n\n');
    return String(value || '');
  };

  const safeChoices = Array.isArray(parsed.choiceSummary)
    ? parsed.choiceSummary
        .filter(item => item && (item.choice || item.impact))
        .slice(0, 8)
        .map(item => ({
          choice: String(item.choice || ''),
          impact: String(item.impact || '')
        }))
    : [];

  return {
    novelTitle: parsed.novelTitle || (lang === 'zh' ? '未命名旅程' : 'Untitled Journey'),
    novelText: joinParagraphs(parsed.novelParagraphs || parsed.novelText),
    profileTitle: parsed.profileTitle || (lang === 'zh' ? `${playerLabel}的人物画像` : `${playerLabel}'s Character Profile`),
    playerProfile: joinParagraphs(parsed.profileParagraphs || parsed.playerProfile),
    traits: Array.isArray(parsed.traits) ? parsed.traits.map(String).slice(0, 8) : [],
    relationshipSummary: String(parsed.relationshipSummary || ''),
    choiceSummary: safeChoices,
    characterDimensions: parsed.characterDimensions && typeof parsed.characterDimensions === 'object'
      ? parsed.characterDimensions
      : {},
    endingReflection: String(parsed.endingReflection || '')
  };
}

function buildDeterministicReviewFallback({ lang, playerLabel, storyLog, endingMeta, plainLog, finalCastNames }) {
  const inferredDimensions = inferCharacterDimensionsFromLog({ lang, storyLog });
  const choices = storyLog
    .filter(item => item.playerChoice)
    .slice(-8)
    .map(item => ({
      choice: item.playerChoice,
      impact: lang === 'zh'
        ? `这个选择推动了 ${item.location || '当前场景'} 的剧情，并影响了随后角色对 ${playerLabel} 的回应。`
        : `This choice moved the scene at ${item.location || 'the current location'} forward and shaped how others responded to ${playerLabel}.`
    }));

  const castNames = finalCastNames || (endingMeta?.finalCast?.length ? endingMeta.finalCast.join(', ') : '');
  const endingTitle = endingMeta?.endingTitle || (lang === 'zh' ? '未命名结局' : 'Untitled Ending');

  if (lang === 'zh') {
    return {
      novelTitle: endingTitle,
      novelText: plainLog || '故事记录暂时为空。这个结果说明前端没有成功保存主线 storyLog。',
      profileTitle: `${playerLabel}的人物画像`,
      playerProfile: `${playerLabel} 的人物画像暂时无法由模型完整生成，但仍可以从本地记录看出：这个角色的性格由一路上的选择、说过的话、承担的风险和建立的关系共同塑造。${choices.length ? '从关键选择来看，TA 不是被动旁观者，而是在冲突中不断定义自己立场的人。' : '目前记录到的关键选择较少，所以画像会比较简略。'}`,
      traits: choices.length ? ['主动选择', '关系驱动', '在冲突中行动'] : ['观察者', '未完全展开'],
      relationshipSummary: castNames ? `最终同伴记录：${castNames}。` : '最终同伴记录不足。',
      choiceSummary: choices,
      characterDimensions: inferredDimensions,
      endingReflection: '这是一份本地 fallback 总结，说明 AI 总结接口或 JSON 解析失败，但故事记录本身仍然保留。'
    };
  }

  return {
    novelTitle: endingTitle,
    novelText: plainLog || 'The story log is empty. This means the frontend did not successfully save the main storyLog.',
    profileTitle: `${playerLabel}'s Character Profile`,
    playerProfile: `${playerLabel}'s full AI-generated profile failed, but the local story log still shows that this character is shaped by choices, dialogue, risks, and relationships. ${choices.length ? 'Based on the recorded choices, they are not a passive observer but someone who defines themselves through conflict.' : 'There are not enough recorded choices yet, so the profile is brief.'}`,
    traits: choices.length ? ['active chooser', 'relationship-driven', 'acts under conflict'] : ['observer', 'not fully developed'],
    relationshipSummary: castNames ? `Final cast record: ${castNames}.` : 'Final cast record is incomplete.',
    choiceSummary: choices,
    characterDimensions: inferredDimensions,
    endingReflection: 'This is a local fallback summary. The AI review call or JSON parsing failed, but the story log was preserved.'
  };
}

function inferCharacterDimensionsFromLog({ lang, storyLog }) {
  const allText = storyLog.map(item => `${item.playerChoice || ''} ${item.narration || ''} ${item.dialogue || ''}`).join(' ').toLowerCase();

  const hasAsk = /问|询问|观察|wait|ask|listen|observe|look|why|how|what/.test(allText);
  const hasAction = /冲|前进|保护|阻止|攻击|选择|站|靠近|move|go|protect|stop|attack|choose|step/.test(allText);
  const hasTrust = /相信|信任|一起|帮助|救|friend|trust|together|help|save/.test(allText);
  const hasConflict = /拒绝|质问|反抗|敌|宿敌|fight|refuse|challenge|enemy|rival/.test(allText);
  const hasFeeling = /担心|害怕|希望|痛|记忆|心|care|fear|hope|memory|feel/.test(allText);

  if (lang === 'zh') {
    return {
      mbtiLike: hasAction && hasTrust ? 'ENFJ / ESFJ 倾向' : hasAsk && hasFeeling ? 'INFJ / INFP 倾向' : hasAction ? 'ESTP / ENTJ 倾向' : 'INFJ 倾向',
      alignment: hasTrust && !hasConflict ? '中立善良' : hasConflict && hasTrust ? '混乱善良' : hasConflict ? '混乱中立' : '守序中立',
      agencyStyle: hasAction ? '主动推进型' : '观察判断型',
      relationshipStyle: hasTrust ? '关系驱动，倾向建立信任' : '边界感较强，先观察再靠近',
      conflictStyle: hasConflict ? '愿意正面质问或对抗' : '倾向先理解局势，再选择介入方式',
      decisionBias: hasFeeling ? '情感与直觉并重' : '情境判断优先',
      riskLevel: hasAction && hasConflict ? '高风险承受' : hasAction ? '中等风险承受' : '谨慎型'
    };
  }

  return {
    mbtiLike: hasAction && hasTrust ? 'ENFJ / ESFJ leaning' : hasAsk && hasFeeling ? 'INFJ / INFP leaning' : hasAction ? 'ESTP / ENTJ leaning' : 'INFJ leaning',
    alignment: hasTrust && !hasConflict ? 'Neutral Good' : hasConflict && hasTrust ? 'Chaotic Good' : hasConflict ? 'Chaotic Neutral' : 'Lawful Neutral',
    agencyStyle: hasAction ? 'Proactive driver' : 'Observer and evaluator',
    relationshipStyle: hasTrust ? 'Relationship-driven, trust-building' : 'Boundary-conscious, observes before getting close',
    conflictStyle: hasConflict ? 'Willing to confront directly' : 'Understands the situation before stepping in',
    decisionBias: hasFeeling ? 'Emotion and intuition balanced' : 'Context-first judgment',
    riskLevel: hasAction && hasConflict ? 'High risk tolerance' : hasAction ? 'Moderate risk tolerance' : 'Cautious'
  };
}

function makeDefaultPlayerRelations() {
  return CHARACTER_IDS.reduce((acc, id) => {
    acc[id] = 'stranger';
    return acc;
  }, {});
}

const OPENING_VARIANTS = [
  {
    present: ['player', 'cloud', 'tifa'],
    zh: '在第七天堂打烊后的吧台旁，Cloud 沉默地擦着剑，Tifa 把一份被烧焦的 Shinra 文件推到你面前。',
    en: 'After closing time at Seventh Heaven, Cloud silently cleans his sword while Tifa slides a scorched Shinra file toward you.'
  },
  {
    present: ['player', 'aerith', 'zack'],
    zh: '在一座临时花棚里，Aerith 听见生命之流的低语，Zack 却带来了与她感知完全相反的线索。',
    en: 'Inside a makeshift flower shelter, Aerith hears the Lifestream whisper while Zack brings a clue that contradicts what she senses.'
  },
  {
    present: ['player', 'cloud', 'barrett'],
    zh: '在一栋高楼屋顶上，Cloud 和 Barret 观察巡逻路线，而你发现远处的魔晄灯正在以异常节奏闪烁。',
    en: 'On a high rooftop, Cloud and Barret watch the patrol routes while you notice the mako lights flickering in an unnatural rhythm.'
  },
  {
    present: ['player', 'tifa', 'barrett'],
    zh: '在地下通道里，Tifa 试图安抚一群惊慌的居民，Barret 却已经准备冲出去拦截 Shinra 的车队。',
    en: 'In an underground passage, Tifa tries to calm frightened civilians while Barret prepares to intercept a Shinra convoy.'
  },
  {
    present: ['player', 'cloud', 'sephiroth'],
    zh: '在一片被月光照亮的废墟中，Sephiroth 像早已等在那里一样出现，Cloud 的手指僵在剑柄上。',
    en: 'In moonlit ruins, Sephiroth appears as if he has been waiting all along, and Cloud freezes with his hand on the sword hilt.'
  },
  {
    present: ['player', 'aerith', 'tifa', 'cloud'],
    zh: '在一节停运的列车车厢里，Aerith 说这里的花香不该存在，Tifa 则发现 Cloud 对这个地方的记忆前后矛盾。',
    en: 'Inside a stalled train car, Aerith says the scent of flowers should not exist here, while Tifa notices Cloud’s memory of the place contradicts itself.'
  }
];

function chooseOpeningVariant() {
  return OPENING_VARIANTS[Math.floor(Math.random() * OPENING_VARIANTS.length)];
}


function ensureMinimumStoryCast(present, fallbackPresent = [], minSize = 3) {
  const allowed = ['player', ...CHARACTER_IDS];
  const result = Array.from(new Set([...(present || []), ...(fallbackPresent || [])]))
    .filter(id => allowed.includes(id));

  if (!result.includes('player')) result.unshift('player');

  const pool = ['cloud', 'tifa', 'aerith', 'zack', 'barrett', 'sephiroth'];
  let cursor = Math.floor(Math.random() * pool.length);

  while (result.length < minSize && pool.some(id => !result.includes(id))) {
    const id = pool[cursor % pool.length];
    if (!result.includes(id)) result.push(id);
    cursor += 1;
  }

  return result;
}

function characterDisplayName(id, targetLang = 'zh') {
  return CHAR_NAMES[targetLang]?.[id] || CHAR_NAMES.en[id] || id;
}

function characterMentionedInText(id, text = '') {
  const names = [
    id,
    CHAR_NAMES.zh[id],
    CHAR_NAMES.en[id],
    id === 'barrett' ? 'barret' : '',
    id === 'aerith' ? 'aeris' : '',
    id === 'zack' ? 'zack fair' : ''
  ].filter(Boolean);

  const lower = String(text || '').toLowerCase();
  return names.some(name => lower.includes(String(name).toLowerCase()));
}

function buildCastEntryLine({ characters, targetLang = 'zh', isAutoAdded = false }) {
  if (!characters.length) return '';

  const names = characters.map(id => characterDisplayName(id, targetLang)).join(targetLang === 'zh' ? '、' : ', ');

  if (targetLang === 'zh') {
    return isAutoAdded
      ? `${names} 在这一刻真正进入局势：有人带来新的线索，有人用沉默表明立场，让这场冲突不再只是原来的几个人之间的事。`
      : `${names} 的反应也改变了现场的气氛，TA不再只是旁观，而是把自己的判断带进了这场对峙。`;
  }

  return isAutoAdded
    ? `${names} truly enters the situation now: someone brings a new clue, someone takes a stance through silence, and the conflict is no longer limited to the original group.`
    : `${names}'s reaction changes the air in the scene. They are no longer just watching; their judgment now shapes the confrontation.`;
}

function syncPresentCastWithNarration({ narration, dialogue, speaker, present, rawPresent, previousPresent, targetLang }) {
  let nextNarration = String(narration || '').trim();
  const combinedText = `${nextNarration}\n${dialogue || ''}`;

  const canonPresent = present.filter(id => id !== 'player' && CHARACTER_IDS.includes(id));
  const rawCanonPresent = (rawPresent || []).filter(id => id !== 'player' && CHARACTER_IDS.includes(id));
  const previousCanonPresent = (previousPresent || []).filter(id => id !== 'player' && CHARACTER_IDS.includes(id));

  // Characters that were added by frontend normalization, not by the model.
  const autoAdded = canonPresent.filter(id => !rawCanonPresent.includes(id));

  // Characters that newly appear in this scene compared with previous scene.
  const newlyPresent = canonPresent.filter(id => !previousCanonPresent.includes(id));

  // Any present character who is visible in UI but invisible in text.
  const invisibleInText = canonPresent.filter(id =>
    id !== speaker &&
    !characterMentionedInText(id, combinedText)
  );

  const entryCharacters = Array.from(new Set([...autoAdded, ...newlyPresent, ...invisibleInText])).slice(0, 3);
  if (!entryCharacters.length) return nextNarration;

  const autoEntry = entryCharacters.filter(id => autoAdded.includes(id));
  const normalEntry = entryCharacters.filter(id => !autoAdded.includes(id));

  const lines = [];
  if (autoEntry.length) lines.push(buildCastEntryLine({ characters: autoEntry, targetLang, isAutoAdded: true }));
  if (normalEntry.length) lines.push(buildCastEntryLine({ characters: normalEntry, targetLang, isAutoAdded: false }));

  return [nextNarration, ...lines.filter(Boolean)].filter(Boolean).join('\n');
}

function makeFreeInputOption(targetLang = 'zh') {
  return {
    text: targetLang === 'zh' ? '直接说出自己的想法或行动' : 'Say exactly what you want to do or say',
    target: 'free'
  };
}

function ensureFreeInputOption(options, targetLang = 'zh') {
  const safe = Array.isArray(options) ? options.filter(Boolean) : [];
  if (safe.some(o => o.target === 'end')) return safe.slice(0, 4);

  const cleaned = safe
    .filter(o => o && typeof o.text === 'string' && o.text.trim())
    .map(o => ({
      text: o.text.trim(),
      target: ['free', 'end', 'joy_action'].includes(o.target) ? o.target : 'joy_action'
    }));

  const free = cleaned.find(o => o.target === 'free') || makeFreeInputOption(targetLang);
  const nonFree = cleaned.filter(o => o.target !== 'free').slice(0, 3);

  return [...nonFree, free];
}


export default function Home() {
  const [lang, setLang] = useState('zh');

  // Top-level screen. Group chat is now a real separate page, not an overlay.
  const [screenMode, setScreenMode] = useState('story'); // story | groupSetup | groupChat

  // Player identity.
  const [playerName, setPlayerName] = useState('');
  const [draftPlayerName, setDraftPlayerName] = useState('');

  // Story mode state.
  const [phase, setPhase] = useState('nameInput'); // nameInput | loading | narration | narrationPause | dialogue | options | ended
  const [displayText, setDisplayText] = useState('');
  const [speaker, setSpeaker] = useState('');
  const [speakerColor, setSpeakerColor] = useState('#9ac7ff');
  const [presentChars, setPresentChars] = useState([]);
  const [activeChar, setActiveChar] = useState(null);
  const [options, setOptions] = useState([]);
  const [freeInput, setFreeInput] = useState('');
  const [history, setHistory] = useState([]);
  const [currentScene, setCurrentScene] = useState(null);
  const [storyStep, setStoryStep] = useState(0);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [showFreeInput, setShowFreeInput] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pendingDialogue, setPendingDialogue] = useState(null);
  const [endingMeta, setEndingMeta] = useState(null);
  const [storyLog, setStoryLog] = useState([]);
  const [storyReview, setStoryReview] = useState(null);
  const [reviewTab, setReviewTab] = useState('novel'); // novel | profile | choices
  const [reviewBusy, setReviewBusy] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const MAX_STEPS = 9;

  // Group chat state.
  const [playerRelations, setPlayerRelations] = useState(makeDefaultPlayerRelations());
  const [groupChatMessages, setGroupChatMessages] = useState([]);
  const [groupChatInput, setGroupChatInput] = useState('');
  const [groupChatBusy, setGroupChatBusy] = useState(false);
  const [groupMemoryBusy, setGroupMemoryBusy] = useState(false);
  const [groupChatMemory, setGroupChatMemory] = useState('');
  const [groupMemoryItems, setGroupMemoryItems] = useState([]);
  const [memoryPanelOpen, setMemoryPanelOpen] = useState(false);
  const [memoryDraftSubject, setMemoryDraftSubject] = useState('group');
  const [memoryDraftText, setMemoryDraftText] = useState('');
  const [groupSetupTouched, setGroupSetupTouched] = useState(false);

  const typeRef = useRef(null);
  const inputRef = useRef(null);
  const chatInputRef = useRef(null);
  const chatScrollRef = useRef(null);
  const groupRequestTimerRef = useRef(null);

  const STORAGE_KEYS = {
    playerName: 'ff7_text_player_name_v1',
    playerRelations: 'ff7_group_player_relations_v1',
    groupChatMessages: 'ff7_group_chat_messages_v1',
    groupChatMemory: 'ff7_group_chat_memory_v1',
    groupMemoryItems: 'ff7_group_memory_items_v1'
  };

  const [hasSavedChat, setHasSavedChat] = useState(false);

  const [stars, setStars] = useState([]);

  const UI = {
    zh: {
      loading: '连接生命之流…',
      generating: '生命之流涌动…',
      chooseLabel: '— 选择行动 —',
      inputPlaceholder: '以你的身份说话…',
      send: '发送',
      continueHint: '▸ 继续',
      start: '开始故事',
      namePlaceholder: '输入你的名字',
      backStory: '返回主线',
      groupChat: '群聊',
      setupTitle: '进入群聊前，先设定你和每个人的关系',
      startChat: '进入群聊',
      chatPlaceholder: '在群聊里说点什么…',
      relationHint: '这个设定只影响群聊里的熟悉程度、称呼、语气和边界，不影响主线故事。',
      storyMode: '主线故事',
      resetStory: '重开',
      saveNotice: '已保存上次群聊，可继续上一次记录。',
      continueSaved: '继续上次群聊',
      clearSaved: '清空群聊记录',
      randomEvent: '随机事件',
      resetChatConnection: '重置连接',
      refreshMemory: '刷新记忆',
      memoryPanel: '记忆管理',
      memoryManagerTitle: '群聊记忆管理',
      memoryRefreshed: '群聊记忆已更新。',
      memoryCleared: '群聊记忆已清空。',
      memoryDeleted: '记忆已删除。',
      clearMemory: '清空记忆',
      addMemory: '添加记忆',
      memorySubject: '记忆对象',
      memoryContent: '记忆内容',
      memoryPlaceholder: '比如：Cloud 记得你刚才在确认大家是否还在线。',
      noMemories: '暂无结构化记忆。可以先聊天、刷新记忆，或者手动添加一条。',
      globalMemory: '全局群聊',
      deleteMemory: '删除',
      close: '关闭',
      chatTimeout: '群聊请求超时了，已自动解除卡住状态。可以再发一次，或者点“重置连接”。',
      viewReview: '回顾故事',
      reviewTitle: '故事回顾',
      novelTab: '小说回顾',
      choicesTab: '选择总结',
      dimensionsTab: '角色维度',
      generatingReview: '正在整理旅程…',
      regenerateReview: '重新生成总结',
      title: 'FFVII · TEXT CHRONICLE'
    },
    en: {
      loading: 'Connecting to the Lifestream…',
      generating: 'The Lifestream stirs…',
      chooseLabel: '— choose your action —',
      inputPlaceholder: 'Speak as yourself…',
      send: 'SEND',
      continueHint: '▸ continue',
      start: 'Start Story',
      namePlaceholder: 'Enter your name',
      backStory: 'Back to Story',
      groupChat: 'Group Chat',
      setupTitle: 'Before entering the group chat, set your relationship with everyone',
      startChat: 'Enter Chat',
      chatPlaceholder: 'Say something in the group chat…',
      relationHint: 'This setting only affects group-chat familiarity, tone, nicknames, and boundaries. It does not affect the main story.',
      storyMode: 'Story',
      resetStory: 'Reset',
      saveNotice: 'Saved group chat found. You can continue the previous session.',
      continueSaved: 'Continue Saved Chat',
      clearSaved: 'Clear Chat History',
      randomEvent: 'Random Event',
      resetChatConnection: 'Reset Chat',
      refreshMemory: 'Refresh Memory',
      memoryPanel: 'Memory Manager',
      memoryManagerTitle: 'Group Chat Memory Manager',
      memoryRefreshed: 'Group chat memory was updated.',
      memoryCleared: 'Group chat memory was cleared.',
      memoryDeleted: 'Memory deleted.',
      clearMemory: 'Clear Memory',
      addMemory: 'Add Memory',
      memorySubject: 'Memory Subject',
      memoryContent: 'Memory Content',
      memoryPlaceholder: 'Example: Cloud remembers that you were checking whether everyone was still online.',
      noMemories: 'No structured memories yet. Chat, refresh memory, or add one manually.',
      globalMemory: 'Global Chat',
      deleteMemory: 'Delete',
      close: 'Close',
      chatTimeout: 'The group chat request timed out. The stuck state was released. Try again or press Reset Chat.',
      viewReview: 'Review Story',
      reviewTitle: 'Story Review',
      novelTab: 'Novel View',
      choicesTab: 'Choice Summary',
      dimensionsTab: 'Character Dimensions',
      generatingReview: 'Organizing your journey…',
      regenerateReview: 'Regenerate Review',
      title: 'FFVII · TEXT CHRONICLE'
    }
  };

  useEffect(() => {
    setStars(Array.from({ length: 60 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      width: `${Math.random() * 2 + 1}px`,
      height: `${Math.random() * 2 + 1}px`,
      duration: `${2 + Math.random() * 3}s`,
      delay: `${Math.random() * 3}s`
    })));
  }, []);

  useEffect(() => {
    try {
      const savedName = window.localStorage.getItem(STORAGE_KEYS.playerName);
      const savedRelations = window.localStorage.getItem(STORAGE_KEYS.playerRelations);
      const savedMessages = window.localStorage.getItem(STORAGE_KEYS.groupChatMessages);
      const savedMemory = window.localStorage.getItem(STORAGE_KEYS.groupChatMemory);
      const savedMemoryItems = window.localStorage.getItem(STORAGE_KEYS.groupMemoryItems);

      if (savedName) {
        setPlayerName(savedName);
        setDraftPlayerName(savedName);
      }
      if (savedRelations) {
        const parsed = JSON.parse(savedRelations);
        setPlayerRelations(prev => ({ ...prev, ...parsed }));
      }
      if (savedMessages) {
        const parsedMessages = JSON.parse(savedMessages);
        if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
          setGroupChatMessages(parsedMessages);
          setHasSavedChat(true);
        }
      }
      if (savedMemory) {
        setGroupChatMemory(savedMemory);
      }
      if (savedMemoryItems) {
        const parsedMemoryItems = JSON.parse(savedMemoryItems);
        if (Array.isArray(parsedMemoryItems)) setGroupMemoryItems(parsedMemoryItems);
      }
    } catch {
      setHasSavedChat(false);
    }
  }, []);

  useEffect(() => {
    try {
      if (playerName) window.localStorage.setItem(STORAGE_KEYS.playerName, playerName);
    } catch {}
  }, [playerName]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.playerRelations, JSON.stringify(playerRelations));
    } catch {}
  }, [playerRelations]);

  useEffect(() => {
    try {
      if (groupChatMessages.length > 0) {
        window.localStorage.setItem(STORAGE_KEYS.groupChatMessages, JSON.stringify(groupChatMessages.slice(-100)));
        setHasSavedChat(true);
      }
    } catch {}
  }, [groupChatMessages]);

  useEffect(() => {
    try {
      if (groupChatMemory) {
        window.localStorage.setItem(STORAGE_KEYS.groupChatMemory, groupChatMemory);
      }
    } catch {}
  }, [groupChatMemory]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.groupMemoryItems, JSON.stringify(groupMemoryItems.slice(-40)));
    } catch {}
  }, [groupMemoryItems]);

  useEffect(() => {
    if (screenMode === 'groupChat') {
      requestAnimationFrame(() => {
        if (chatScrollRef.current) {
          chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
      });
    }
  }, [groupChatMessages, groupChatBusy, screenMode]);

  async function callAPI(systemPrompt, messages) {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemPrompt, messages })
    });
    const data = await res.json();
    if (data.error) throw new Error(data.error);
    return data.content;
  }

  async function callAPIWithTimeout(systemPrompt, messages, timeoutMs = 25000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ systemPrompt, messages }),
        signal: controller.signal
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      return data.content;
    } finally {
      clearTimeout(timer);
    }
  }


  function displayName(id, targetLang = lang) {
    if (id === 'player') return playerName || draftPlayerName || (targetLang === 'zh' ? '你' : 'You');
    return CHAR_NAMES[targetLang][id] || id;
  }

  function typeText(text, onDone) {
    if (typeRef.current) clearInterval(typeRef.current);
    setDisplayText('');
    let i = 0;
    typeRef.current = setInterval(() => {
      if (i < String(text).length) {
        setDisplayText(String(text).slice(0, ++i));
      } else {
        clearInterval(typeRef.current);
        if (onDone) onDone();
      }
    }, 25);
  }

  function appendStoryLog(entry) {
    setStoryLog(prev => [
      ...prev,
      {
        id: `log-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        step: storyStep,
        time: new Date().toISOString(),
        ...entry
      }
    ]);
  }

  function buildPlainStoryLog(log = storyLog) {
    return log.map((item, idx) => {
      const location = item.location ? `[${item.location}]` : '';
      const choice = item.playerChoice ? `${lang === 'zh' ? '玩家选择' : 'Player choice'}: ${item.playerChoice}` : '';
      const narration = item.narration ? `${lang === 'zh' ? '旁白' : 'Narration'}: ${item.narration}` : '';
      const dialogue = item.dialogue ? `${displayName(item.speaker || 'narrator')}: ${item.dialogue}` : '';
      return `${idx + 1}. ${location}\n${choice}\n${narration}\n${dialogue}`.trim();
    }).join('\n\n');
  }


  function normalizeScene(scene, fallbackPresent = ['player', 'cloud']) {
    const allowed = ['player', ...CHARACTER_IDS];

    const rawPresent = Array.isArray(scene.present)
      ? Array.from(new Set(scene.present.filter(id => allowed.includes(id))))
      : [...fallbackPresent];

    let present = [...rawPresent];
    if (!present.includes('player')) present.unshift('player');

    const minCast = storyStep >= 3 ? 4 : 3;
    present = ensureMinimumStoryCast(present, fallbackPresent, minCast);

    const speakerId = allowed.includes(scene.speaker) ? scene.speaker : present[1] || 'cloud';
    const opts = Array.isArray(scene.options) ? scene.options : [];

    const fallbackOptions = [
      { text: lang === 'zh' ? '追问最可疑的线索，逼大家说出隐瞒的部分' : 'Press the most suspicious clue and force the hidden truth out', target: 'joy_action' },
      { text: lang === 'zh' ? '保护现场最脆弱的人，哪怕会错过追击机会' : 'Protect the most vulnerable person here, even if it costs the chase', target: 'joy_action' },
      { text: lang === 'zh' ? '主动冒险引开敌人，让其他人争取时间' : 'Take the risk and draw the enemy away to buy time for the others', target: 'joy_action' },
      makeFreeInputOption(lang)
    ];

    const safeOptions = ensureFreeInputOption(opts.length ? opts : fallbackOptions, lang);

    const narrationWithCast = syncPresentCastWithNarration({
      narration: scene.narration || '',
      dialogue: scene.dialogue || '',
      speaker: speakerId,
      present,
      rawPresent,
      previousPresent: fallbackPresent,
      targetLang: lang
    });

    return {
      location: scene.location || (lang === 'zh' ? '未知地点' : 'Unknown Place'),
      narration: narrationWithCast,
      speaker: speakerId,
      dialogue: scene.dialogue || '',
      present,
      options: safeOptions,
      readyForFinale: Boolean(scene.readyForFinale),
      finaleChoiceText: scene.finaleChoiceText || ''
    };
  }

  function buildCanonRelationshipGuide(ids, targetLang = lang) {
    const unique = Array.from(new Set(ids.filter(Boolean)));
    const rows = [];

    for (let i = 0; i < unique.length; i += 1) {
      for (let j = i + 1; j < unique.length; j += 1) {
        const key = pairKey(unique[i], unique[j]);
        if (CANON_RELATIONSHIPS[key]) rows.push(CANON_RELATIONSHIPS[key][targetLang]);
      }
    }

    return rows.length
      ? rows.map(x => `- ${x}`).join('\n')
      : targetLang === 'zh'
        ? '- 当前角色之间没有需要额外强调的原作关系。'
        : '- No extra canon relationship needs emphasis among the current cast.';
  }

  function buildPlayerRelationshipGuide(targetLang = lang) {
    return CHARACTER_IDS.map(id => {
      const rel = playerRelations[id] || 'stranger';
      const name = CHAR_NAMES[targetLang][id];
      return `- ${displayName('player', targetLang)} ↔ ${name}: ${RELATIONSHIP_TEXT[targetLang][rel]}`;
    }).join('\n');
  }

  function buildStoryGuide(presentIds, targetLang = lang, includeCandidates = false) {
    const names = presentIds.map(id => displayName(id, targetLang)).join(', ');
    const candidates = includeCandidates
      ? targetLang === 'zh'
        ? `\n可加入的新角色：${CHARACTER_IDS.map(id => CHAR_NAMES.zh[id]).join('、')}。主线应逐步扩展群像，每幕 present 至少包含 player + 2名原作角色，中后期尽量包含 player + 3名原作角色。`
        : `\nPossible new characters: ${CHARACTER_IDS.map(id => CHAR_NAMES.en[id]).join(', ')}. The main story should gradually expand the ensemble. Each present should include player + at least 2 canon characters, and mid/late scenes should aim for player + 3 canon characters.`
      : '';

    return targetLang === 'zh'
      ? `${RELATIONSHIP_CORE_RULES.zh.map(x => `- ${x}`).join('\n')}

当前在场：${names}
玩家名：${displayName('player', targetLang)}

主线玩家设定：
- ${displayName('player', targetLang)} 是主线故事里的独立原创角色。
- 不读取群聊里的朋友、恋人、陌生人、伙伴、敌人设定。
- 主线关系必须只由主线剧情中的选择、对话和事件自然发展。

原作人物关系：
${buildCanonRelationshipGuide(presentIds, targetLang)}
${candidates}

关键规则：
- 玩家只能决定 ${displayName('player', targetLang)} 自己说什么、做什么。
- 选项必须是玩家自己的行动或台词，不要替其他角色做决定。
- 新角色只有出现在 present 里，前端才会显示。
- 只要角色出现在 present 里，narration 或 dialogue 必须体现 TA 的登场、动作、信息、反应或立场，不能只在 UI 头像栏出现。`
      : `${RELATIONSHIP_CORE_RULES.en.map(x => `- ${x}`).join('\n')}

Current cast: ${names}
Player name: ${displayName('player', targetLang)}

Main-story player setup:
- ${displayName('player', targetLang)} is an independent original character in the main story.
- Do not read or use the group-chat relationship settings such as friend, lover, stranger, partner, or enemy.
- Main-story relationships must develop only from main-story choices, dialogue, and events.

Canon relationships:
${buildCanonRelationshipGuide(presentIds, targetLang)}
${candidates}

Key rules:
- The player only controls ${displayName('player', targetLang)}'s own words and actions.
- Choices must be the player's own action or line, not other characters' decisions.
- New characters only appear in the UI if they are included in present.
- If a character appears in present, narration or dialogue must show their entrance, action, information, reaction, or stance. They must not appear only in the UI avatar rail.`;
  }

  function getArcInstruction(step, targetLang = lang) {
    if (targetLang === 'zh') {
      if (step <= 2) return '早期剧情：从一个鲜明的起点展开。每幕至少让玩家之外的2名角色参与行动或表达立场，不要只让一个人说话。';
      if (step <= 5) return '中期剧情：引入或强化不同角色的目标冲突。每幕至少3名原作角色在场或被直接牵涉，让动机互相碰撞。';
      if (step <= 8) return '后期剧情：角色立场变得明显，玩家选择必须影响信任、牺牲、真相或队伍分裂，不要只是换一句台词。';
      return '高潮剧情：收束前文线索，给出一个有力量、有升华、有代价的结局。';
    }
    if (step <= 2) return 'Early arc: start with a strong, distinct scene. Each scene must involve at least two non-player characters acting or taking a position.';
    if (step <= 5) return 'Middle arc: introduce or strengthen conflicting character goals. Each scene should include or directly involve at least three canon characters.';
    if (step <= 8) return 'Late arc: character positions should be sharp. Player choices must affect trust, sacrifice, truth, or party fracture, not just change one line.';
    return 'Climax: tie the story threads together and deliver a meaningful ending with consequence and emotional lift.';
  }

  function beginStory() {
    const name = (draftPlayerName || playerName || 'Joy').trim();
    setPlayerName(name);
    setDraftPlayerName(name);
    setScreenMode('story');
    startGame(lang, name);
  }

  async function startGame(language = lang, explicitName) {
    const l = language || lang;
    const name = explicitName || playerName || draftPlayerName || 'Joy';

    setBusy(true);
    setPhase('loading');
    setStoryStep(0);
    setLoadingMsg(UI[l].loading);
    setOptions([]);
    setShowFreeInput(false);
    setHistory([]);
    setCurrentScene(null);
    setPresentChars([]);
    setActiveChar(null);
    setEndingMeta(null);
    setStoryLog([]);
    setStoryReview(null);
    setShowReview(false);
    setReviewTab('novel');

    const openingVariant = chooseOpeningVariant();
    const openingPresent = openingVariant.present;
    const speakerChoices = openingPresent.join('|');
    const openingHint = l === 'zh' ? openingVariant.zh : openingVariant.en;
    const systemPrompt = l === 'zh'
      ? `你是互动文字游戏叙事引擎。生成开场场景。
本次开局：${openingHint}
不要每次都在酒吧开始，不要总是使用同一个在场阵容。让地点、角色和冲突都尽量不同。
${buildStoryGuide(openingPresent, l, false)}
返回 ONLY 一个严格 JSON object，不要 markdown，不要解释，不要代码块：
{"location":"地点","narration":"旁白2-3句","speaker":"${speakerChoices}","dialogue":"一句角色台词","present":[${openingPresent.map(id => `"${id}"`).join(',')}],"options":[{"text":"把最危险的猜测直接说出来，看谁先露出破绽","target":"joy_action"},{"text":"先稳住最不安的人，把冲突从人群里带开","target":"joy_action"},{"text":"重新检查被忽略的细节","target":"joy_action"},{"text":"直接说出自己的想法或行动","target":"free"}],"readyForFinale":false,"finaleChoiceText":""}`
      : `You are an interactive narrative engine. Generate the opening scene.
This run begins with: ${openingHint}
Do not start every time in a bar. Vary the location, cast, and conflict.
${buildStoryGuide(openingPresent, l, false)}
Return ONLY one strict JSON object. No markdown, no explanation, no code fences:
{"location":"place","narration":"2-3 narration sentences","speaker":"${speakerChoices}","dialogue":"one character line","present":[${openingPresent.map(id => `"${id}"`).join(',')}],"options":[{"text":"Say the most dangerous guess out loud and watch who reacts first","target":"joy_action"},{"text":"Calm the most shaken person and pull the conflict away","target":"joy_action"},{"text":"Recheck the overlooked detail","target":"joy_action"},{"text":"Say exactly what you want to do or say","target":"free"}],"readyForFinale":false,"finaleChoiceText":""}`;

    try {
      const raw = await callAPI(systemPrompt, [{ role: 'user', content: l === 'zh' ? '生成开场' : 'Generate opening' }]);
      let parsedScene;
      try {
        parsedScene = safeJsonObject(raw);
      } catch (parseError) {
        console.warn('Opening scene JSON parse failed. Falling back to text scene.', parseError);
        console.warn('Raw opening response:', raw);
        parsedScene = buildFallbackSceneFromText(raw, openingPresent, l);
      }
      const scene = normalizeScene(parsedScene, openingPresent);
      setCurrentScene(scene);
      setPresentChars(scene.present);
      setPhase('narration');
      setSpeaker(CHAR_NAMES[l].narrator);
      setSpeakerColor('#9ac7ff');
      setActiveChar(null);

      typeText(scene.narration, () => {
        setPendingDialogue(scene);
        setPhase('narrationPause');
        setBusy(false);
      });
    } catch (error) {
      console.error('Opening scene failed after API call or fallback:', error);
      setPhase('dialogue');
      setSpeaker(CHAR_NAMES[l].system);
      setSpeakerColor('#ff6060');
      typeText(l === 'zh'
        ? '生命之流返回了内容，但前端整理场景时失败了。请看浏览器 Console 的 Opening scene failed 详细错误。'
        : 'The Lifestream returned content, but the frontend failed while building the scene. Check the browser Console for Opening scene failed details.');
      setBusy(false);
    }
  }

  function continueFromNarration() {
    const scene = pendingDialogue;
    if (!scene) return;

    setPhase('dialogue');
    setSpeaker(displayName(scene.speaker));
    setSpeakerColor(CHAR_COLORS[scene.speaker] || '#9ac7ff');
    setActiveChar(scene.speaker);
    setBusy(true);

    typeText(scene.dialogue, () => {
      appendStoryLog({
        type: 'scene',
        location: scene.location,
        playerChoice: scene.playerChoice || '',
        narration: scene.narration,
        speaker: scene.speaker,
        dialogue: scene.dialogue,
        present: scene.present || []
      });

      const newHistory = [
        ...history,
        { role: 'user', content: `Scene: ${scene.narration}` },
        { role: 'assistant', content: `[${displayName(scene.speaker)}]: ${scene.dialogue}` }
      ];
      setHistory(newHistory);
      setOptions(scene.options);
      setShowFreeInput(false);
      setPhase('options');
      setPendingDialogue(null);
      setBusy(false);
    });
  }

  async function handleOption(opt) {
    if (busy) return;
    if (opt.target === 'free') {
      setShowFreeInput(true);
      setOptions([]);
      setTimeout(() => inputRef.current?.focus(), 100);
      return;
    }
    if (opt.target === 'end') {
      await finishStory();
      return;
    }
    await advanceStory(opt.text, false);
  }

  async function handleFreeInput() {
    if (!freeInput.trim() || busy) return;
    const text = freeInput.trim();
    setFreeInput('');
    await advanceStory(text, true);
  }

  async function advanceStory(playerText, isFree) {
    setBusy(true);
    setOptions([]);
    setShowFreeInput(false);
    setPhase('loading');
    setLoadingMsg(UI[lang].generating);

    const previousPresent = currentScene?.present || ['player', 'cloud', 'tifa'];
    const nextStep = storyStep + 1;
    const speakerChoices = ['player', ...CHARACTER_IDS].join('|');

    const systemPrompt = lang === 'zh'
      ? `你是互动文字游戏叙事引擎。根据玩家选择推进下一幕。
${buildStoryGuide(previousPresent, lang, true)}
当前阶段：${getArcInstruction(nextStep, lang)}
请用中文继续，不要切换语言。
玩家这一步${isFree ? '自由输入' : '选择'}：${playerText}

要求：
- 生成新的 narration、一个最合适角色的 dialogue、更新 present 和下一组选项。
- 每一幕 present 必须包含 player + 至少2名原作角色；中后期尽量包含 player + 3名原作角色。
- narration 里要让至少2-3个角色被卷入行动、冲突或表态，而不是只让一个角色讲话。
- 如果 present 新增了角色，必须写出 TA 的登场方式、带来的信息、动作或立场。UI 头像出现必须和剧情同步。
- 选项只能代表 ${displayName('player')} 自己的行动或台词。
- 必须生成4个差异明显的选项：强硬对抗、保护/共情、调查/理性、冒险/牺牲或欺骗。不要同义改写。
- 每个选项都应该暗示不同代价或后果，这样故事回顾和人物画像能真正不同。
- 必须保留一个自由输入选项，target 必须是 "free"，用于玩家自己打字决定行动。
- 对话简短，有冲突，有具体情境，不要空泛命运感。
- 如果加入新角色，必须放进 present，并明确写出 TA 为什么出现、带来了什么信息、做了什么动作或表达了什么立场。
返回 ONLY 一个严格 JSON object，不要 markdown，不要解释，不要代码块：
{"location":"地点","narration":"旁白2-3句","speaker":"${speakerChoices}","dialogue":"一句角色台词","present":[${previousPresent.map(id => `"${id}"`).join(',')}],"options":[{"text":"把最危险的猜测直接说出来，看谁先露出破绽","target":"joy_action"},{"text":"挡在即将失控的人面前，要求大家先后退一步","target":"joy_action"},{"text":"重新核对刚才的时间线，指出其中一个不可能成立的细节","target":"joy_action"},{"text":"直接说出自己的想法或行动","target":"free"}],"readyForFinale":false,"finaleChoiceText":""}`
      : `You are an interactive narrative engine. Continue the next scene based on the player's choice.
${buildStoryGuide(previousPresent, lang, true)}
Current arc: ${getArcInstruction(nextStep, lang)}
Please continue in English only.
Player ${isFree ? 'free input' : 'choice'}: ${playerText}

Requirements:
- Generate new narration, one fitting character dialogue, updated present, and next choices.
- Every scene's present must include player + at least 2 canon characters; mid/late scenes should aim for player + 3 canon characters.
- The narration must involve 2-3 characters in action, conflict, or stance-taking, not just one speaker talking.
- If present adds a new character, write their entrance, information, action, or stance. UI avatar appearance must be synchronized with story presence.
- Choices can only represent ${displayName('player')}'s own actions or lines.
- Generate 4 clearly different choices: confrontation, protection/empathy, investigation/reasoning, risk/sacrifice or deception. Do not paraphrase the same option.
- Each option should imply different costs or consequences so the story review and profile can truly diverge.
- Always keep one free-input option with target "free" so the player can type their own action.
- Keep dialogue short, concrete, and conflict-driven.
- If you introduce a new character, include them in present and clearly show why they appeared, what information they brought, what action they took, or what stance they expressed.
Return ONLY one strict JSON object. No markdown, no explanation, no code fences:
{"location":"place","narration":"2-3 narration sentences","speaker":"${speakerChoices}","dialogue":"one character line","present":[${previousPresent.map(id => `"${id}"`).join(',')}],"options":[{"text":"Say the most dangerous guess out loud and watch who reacts first","target":"joy_action"},{"text":"Step between the person about to snap and everyone else","target":"joy_action"},{"text":"Rebuild the timeline and point out the detail that cannot be true","target":"joy_action"},{"text":"Say exactly what you want to do or say","target":"free"}],"readyForFinale":false,"finaleChoiceText":""}`;

    try {
      const raw = await callAPI(systemPrompt, [...history.slice(-8), { role: 'user', content: playerText }]);
      let parsedScene;
      try {
        parsedScene = safeJsonObject(raw);
      } catch (parseError) {
        console.warn('Next scene JSON parse failed. Falling back to text scene.', parseError);
        console.warn('Raw next-scene response:', raw);
        parsedScene = buildFallbackSceneFromText(raw, previousPresent, lang);
      }
      const scene = normalizeScene(parsedScene, previousPresent);
      scene.playerChoice = playerText;
      setCurrentScene(scene);
      setPresentChars(scene.present);
      setStoryStep(nextStep);

      if (nextStep >= MAX_STEPS || scene.readyForFinale) {
        scene.options = [{
          text: scene.finaleChoiceText || (lang === 'zh' ? '走向结局' : 'Move toward the ending'),
          target: 'end'
        }];
      }

      setPhase('narration');
      setSpeaker(CHAR_NAMES[lang].narrator);
      setSpeakerColor('#9ac7ff');
      setActiveChar(null);

      typeText(scene.narration, () => {
        setPendingDialogue(scene);
        setPhase('narrationPause');
        setBusy(false);
      });
    } catch (error) {
      console.error('Advance story failed after API call or fallback:', error);
      setPhase('options');
      setOptions([
        { text: lang === 'zh' ? '换一个角度重新推进这幕剧情' : 'Try pushing this scene from another angle', target: 'joy_action' },
        { text: lang === 'zh' ? '直接说出自己的想法或行动' : 'Say exactly what you want to do or say', target: 'free' }
      ]);
      setBusy(false);
    }
  }

  async function finishStory() {
    setBusy(true);
    setOptions([]);
    setShowFreeInput(false);
    setPhase('loading');
    setLoadingMsg(lang === 'zh' ? '终章生成中…' : 'Generating finale…');

    const present = currentScene?.present || ['player', 'cloud'];
    const plainStoryLog = buildPlainStoryLog();

    const speakerChoices = Array.from(new Set(present)).join('|');
    const systemPrompt = lang === 'zh'
      ? `你是互动文字游戏终章引擎。根据故事历史生成真正相关的结局。
${buildStoryGuide(present, lang, false)}
请用中文输出，不要切换语言。
故事记录：
${plainStoryLog || '暂无完整记录，请根据当前场景与历史生成结局。'}

要求：
- 结局必须根据前文选择、关键冲突、当前在场角色和玩家行动生成，不能套用固定模板。
- 结局要有“升华”：回答这段旅程让玩家角色学到了什么、失去了什么、守住了什么，或者改变了谁。
- 旁白可以稍长，5-8句，像真正的最终章，不要一句话草草结束。
- endingSummary 需要 3-5 句，具体总结这条路线，不要空泛。
- 最后一位说话角色必须来自 present，台词 1-2 句，有余味。
- 如果前文选择偏向保护、对抗、调查、牺牲或欺骗，结局要体现不同代价。
返回 ONLY 一个严格 JSON object，不要 markdown，不要解释，不要代码块：
{"endingTitle":"独特的结局路线标题","endingSummary":"3-5句具体总结","endingTone":"信任|失去|救赎|牺牲|归来|留在生命之流|真相|决裂","narration":"5-8句结局旁白","speaker":"${speakerChoices}","dialogue":"最后1-2句台词"}`
      : `You are the finale engine. Generate an ending connected to the story history.
${buildStoryGuide(present, lang, false)}
Please continue in English only.

Story log:
${plainStoryLog || 'No full log is available. Generate the ending from the current scene and history.'}

Requirements:
- The ending must be generated from prior choices, key conflicts, current cast, and player actions. Do not use a fixed template.
- The finale needs thematic lift: what the player learned, lost, protected, changed, or finally understood.
- Narration may be longer, 5-8 sentences, like a real final chapter rather than a sudden stop.
- endingSummary must be 3-5 specific sentences summarizing this route.
- The final speaker must be from present. The final line should be 1-2 sentences with emotional aftertaste.
- If the route leaned toward protection, confrontation, investigation, sacrifice, or deception, show the different consequence.
Return ONLY one strict JSON object. No markdown, no explanation, no code fences:
{"endingTitle":"unique ending route title","endingSummary":"3-5 specific sentences","endingTone":"trust|loss|redemption|sacrifice|return|lifestream|truth|fracture","narration":"5-8 sentence final narration","speaker":"${speakerChoices}","dialogue":"final 1-2 sentence line"}`;

    try {
      const raw = await callAPI(systemPrompt, [...history.slice(-8), { role: 'user', content: lang === 'zh' ? `请根据完整故事记录生成最终章：\n${plainStoryLog}` : `Generate the finale from the full story log:\n${plainStoryLog}` }]);
      let finale;
      try {
        finale = safeJsonObject(raw);
      } catch (parseError) {
        console.warn('Finale JSON parse failed. Falling back to text finale.', parseError);
        console.warn('Raw finale response:', raw);
        finale = buildFallbackFinaleFromText(raw, present, lang);
      }
      appendStoryLog({
        type: 'finale',
        location: currentScene?.location || '',
        narration: finale.narration || '',
        speaker: finale.speaker || 'cloud',
        dialogue: finale.dialogue || '',
        present
      });
      setEndingMeta({
        endingTitle: finale.endingTitle || (lang === 'zh' ? '未命名结局' : 'Untitled Ending'),
        endingSummary: finale.endingSummary || '',
        endingTone: finale.endingTone || '',
        finalCast: present
      });

      setPhase('narration');
      setSpeaker(CHAR_NAMES[lang].narrator);
      setSpeakerColor('#9ac7ff');
      setActiveChar(null);
      typeText(finale.narration || '', () => {
        setPendingDialogue({
          speaker: finale.speaker || 'cloud',
          dialogue: finale.dialogue || '',
          options: []
        });
        setPhase('narrationPause');
        setBusy(false);
      });
    } catch {
      const fallbackNarration = lang === 'zh'
        ? `最终，生命之流没有给出一个简单的答案。${displayName('player')} 回望这一路的选择，才意识到所谓结局并不是胜利或失败，而是每个人在代价面前承认了自己的立场。Cloud 的沉默、同伴的犹豫、敌人的逼近，都在这一刻汇成同一个问题：你愿意为了守住什么而继续向前。旅程没有抹去伤痕，却让伤痕变成了方向。`
        : `In the end, the Lifestream did not offer a simple answer. ${displayName('player')} looked back on the choices that shaped the journey and realized the ending was not victory or failure, but the moment everyone admitted what they were willing to protect. Cloud's silence, the party's hesitation, and the enemy's pressure all gathered into one question: what is worth carrying forward? The journey did not erase the scars, but it turned them into direction.`;
      const fallbackDialogue = lang === 'zh'
        ? '如果这就是终点，那至少它是我们自己走到的地方。'
        : 'If this is the end, at least we reached it by our own choices.';
      setEndingMeta({
        endingTitle: lang === 'zh' ? '生命之流的回声' : 'Echo of the Lifestream',
        endingSummary: lang === 'zh' ? '旅程结束了，但你的选择留下了痕迹。' : 'The journey ends, but your choices leave a trace.',
        endingTone: lang === 'zh' ? '归来' : 'return',
        finalCast: present
      });
      setPhase('narration');
      setSpeaker(CHAR_NAMES[lang].narrator);
      setSpeakerColor('#9ac7ff');
      setActiveChar(null);
      typeText(fallbackNarration, () => {
        setPendingDialogue({ speaker: 'player', dialogue: fallbackDialogue, options: [] });
        setPhase('narrationPause');
        setBusy(false);
      });
    }
  }

  function continueEndingDialogue() {
    const finaleLine = pendingDialogue;
    if (!finaleLine) {
      setPhase('ended');
      return;
    }

    setPhase('dialogue');
    setSpeaker(displayName(finaleLine.speaker));
    setSpeakerColor(CHAR_COLORS[finaleLine.speaker] || '#9ac7ff');
    setActiveChar(finaleLine.speaker);
    setBusy(true);

    typeText(finaleLine.dialogue, () => {
      setPendingDialogue(null);
      setPhase('ended');
      setBusy(false);
    });
  }

  function handleNarrationContinue() {
    if (endingMeta) continueEndingDialogue();
    else continueFromNarration();
  }

  function switchLang(l) {
    setLang(l);
    if (phase === 'dialogue' || phase === 'options' || phase === 'narration' || phase === 'narrationPause' || phase === 'ended') {
      if (activeChar) {
        setSpeaker(displayName(activeChar, l));
      } else if (endingMeta) {
        setSpeaker(displayName('narrator', l));
      } else {
        setSpeaker(displayName('narrator', l));
      }
    }
  }

  function openGroupSetup() {
    if (!playerName && draftPlayerName.trim()) setPlayerName(draftPlayerName.trim());
    if (!playerName && !draftPlayerName.trim()) {
      setDraftPlayerName('Joy');
      setPlayerName('Joy');
    }
    setScreenMode('groupSetup');
  }

  function enterGroupChat() {
    const name = (playerName || draftPlayerName || 'Joy').trim();
    setPlayerName(name);
    setDraftPlayerName(name);
    setGroupSetupTouched(true);

    if (groupChatMessages.length === 0) {
      setGroupChatMessages([
        {
          id: `sys-${Date.now()}`,
          speaker: 'system',
          text: lang === 'zh'
            ? `${name} 加入了群聊。先说句话吧。`
            : `${name} joined the group chat. Say something first.`,
          ts: new Date().toISOString()
        }
      ]);
    }
    setScreenMode('groupChat');
    setTimeout(() => chatInputRef.current?.focus(), 100);
  }

  function backToStory() {
    // Important: do not call startGame here. This preserves the main story state.
    setScreenMode('story');
  }

  function normalizeGroupSpeaker(value) {
    const raw = String(value || '').trim().toLowerCase();

    const aliasMap = {
      cloud: ['cloud', '克劳德', 'クラウド'],
      zack: ['zack', 'zack fair', '扎克', '扎克斯', 'ザックス'],
      tifa: ['tifa', 'tifa lockhart', '蒂法', 'ティファ'],
      aerith: ['aerith', 'aeris', 'aerith gainsborough', '爱丽丝', '艾莉丝', 'エアリス'],
      barrett: ['barrett', 'barret', 'barrett wallace', '巴雷特', 'バレット'],
      sephiroth: ['sephiroth', '萨菲罗斯', 'セフィロス']
    };

    for (const [id, names] of Object.entries(aliasMap)) {
      if (names.some(name => raw.includes(name.toLowerCase()))) return id;
    }

    return CHARACTER_IDS.includes(raw) ? raw : null;
  }

  function parseGroupReplies(raw) {
    const text = String(raw || '').trim();
    const cleanedText = text
      .replace(/```\s*json/gi, '')
      .replace(/```/g, '')
      .trim();

    // Preferred for group chat now: speaker-name lines, e.g. Tifa: 在呢，怎么了？
    const lines = cleanedText.split('\n').map(x => x.trim()).filter(Boolean);
    const lineReplies = [];

    for (const line of lines) {
      const m = line.match(/^\[?([^\]:：]+)\]?[：:]\s*(.+)$/);
      if (!m) continue;
      const speaker = normalizeGroupSpeaker(m[1]);
      const msg = m[2].trim();
      if (speaker && msg && !msg.includes('{') && !msg.includes('speaker')) {
        lineReplies.push({ speaker, text: msg });
      }
    }

    if (lineReplies.length) return lineReplies.slice(0, 4);

    // Salvage path: if model ignored instructions and returned JSON.
    try {
      const arr = safeJsonArray(cleanedText);
      const parsed = arr
        .map(x => {
          const speaker = normalizeGroupSpeaker(x?.speaker || x?.name || x?.character || x?.role);
          const msg = String(x?.text || x?.message || x?.content || '').trim();
          return speaker && msg ? { speaker, text: msg } : null;
        })
        .filter(Boolean)
        .slice(0, 4);
      if (parsed.length) return parsed;
    } catch {}

    try {
      const obj = safeJsonObject(cleanedText);
      const arr = obj.messages || obj.replies || obj.chat || obj.response;
      if (Array.isArray(arr)) {
        const parsed = arr
          .map(x => {
            const speaker = normalizeGroupSpeaker(x?.speaker || x?.name || x?.character || x?.role);
            const msg = String(x?.text || x?.message || x?.content || '').trim();
            return speaker && msg ? { speaker, text: msg } : null;
          })
          .filter(Boolean)
          .slice(0, 4);
        if (parsed.length) return parsed;
      }
    } catch {}

    // Do not display raw JSON/code as a chat bubble.
    if (/[\[{][\s\S]*(speaker|text|message|content)[\s\S]*[\]}]/i.test(cleanedText)) {
      return [];
    }

    // Last-resort plain text salvage.
    if (cleanedText && cleanedText.length < 240) {
      const lower = cleanedText.toLowerCase();
      const guessed =
        normalizeGroupSpeaker(lower) ||
        (lower.includes('name') || cleanedText.includes('名字') ? 'aerith' : 'tifa');
      return [{ speaker: guessed, text: cleanedText.replace(/^[\\"“”]+|[\\"“”]+$/g, '').slice(0, 180) }];
    }

    return [];
  }


  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function appendGroupRepliesSequentially(replies, options = {}) {
    const baseDelay = options.baseDelay ?? 650;
    const jitter = options.jitter ?? 550;

    for (let i = 0; i < replies.length; i += 1) {
      const delay = baseDelay + Math.floor(Math.random() * jitter) + i * 180;
      await wait(delay);

      setGroupChatMessages(prev => [
        ...prev,
        {
          id: `r-${Date.now()}-${i}-${Math.random().toString(16).slice(2)}`,
          speaker: replies[i].speaker,
          text: replies[i].text,
          ts: new Date().toISOString()
        }
      ]);
    }
  }



  function memorySubjectLabel(subject, targetLang = lang) {
    if (subject === 'group') return UI[targetLang].globalMemory;
    if (subject === 'player') return displayName('player', targetLang);
    return CHAR_NAMES[targetLang][subject] || subject;
  }

  function getMemorySubjects() {
    return ['group', 'player', ...CHARACTER_IDS];
  }

  function buildStructuredMemoryContext(targetLang = lang) {
    const lines = [];

    if (groupChatMemory) {
      lines.push(targetLang === 'zh'
        ? `[${UI.zh.globalMemory}] ${groupChatMemory}`
        : `[${UI.en.globalMemory}] ${groupChatMemory}`);
    }

    for (const item of groupMemoryItems.slice(-30)) {
      if (!item?.text) continue;
      lines.push(`[${memorySubjectLabel(item.subject || 'group', targetLang)}] ${item.text}`);
    }

    return lines.join('\n') || (targetLang === 'zh' ? '暂无。' : 'None.');
  }

  function upsertAutoMemoryItems(newItems) {
    if (!Array.isArray(newItems) || newItems.length === 0) return;

    setGroupMemoryItems(prev => {
      const manual = prev.filter(item => item.source !== 'auto');
      const existingAuto = prev.filter(item => item.source === 'auto');
      const keptAuto = existingAuto.slice(-10);

      const normalized = newItems
        .filter(item => item && item.text && item.text.trim())
        .slice(0, 8)
        .map(item => ({
          id: `mem-${Date.now()}-${Math.random().toString(16).slice(2)}`,
          subject: getMemorySubjects().includes(item.subject) ? item.subject : 'group',
          text: item.text.trim().slice(0, 220),
          source: 'auto',
          createdAt: new Date().toISOString()
        }));

      return [...manual, ...keptAuto, ...normalized].slice(-40);
    });
  }

  function parseMemoryItems(raw) {
    const text = String(raw || '').replace(/```[\s]*json/gi, '').replace(/```/g, '').trim();
    const lines = text.split('\n').map(x => x.trim()).filter(Boolean);
    const items = [];

    for (const line of lines) {
      const m = line.match(/^([a-zA-Z_]+|玩家|群聊|全局|克劳德|扎克斯|蒂法|爱丽丝|巴雷特|萨菲罗斯)[：:|]\s*(.+)$/);
      if (!m) continue;

      const rawSubject = m[1].toLowerCase();
      let subject = 'group';
      if (['player', '玩家'].includes(rawSubject)) subject = 'player';
      else if (['group', 'chat', 'global', '群聊', '全局'].includes(rawSubject)) subject = 'group';
      else {
        const found = CHARACTER_IDS.find(id =>
          rawSubject.includes(id) ||
          rawSubject.includes(CHAR_NAMES.en[id].toLowerCase()) ||
          rawSubject.includes(CHAR_NAMES.zh[id])
        );
        if (found) subject = found;
      }

      items.push({ subject, text: m[2].trim() });
    }

    if (items.length) return items.slice(0, 8);

    // Fallback: keep the whole summary as a global memory item.
    return text ? [{ subject: 'group', text: text.slice(0, 220) }] : [];
  }

  function addManualMemory() {
    const text = memoryDraftText.trim();
    if (!text) return;

    setGroupMemoryItems(prev => [
      ...prev,
      {
        id: `manual-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        subject: memoryDraftSubject,
        text,
        source: 'manual',
        createdAt: new Date().toISOString()
      }
    ].slice(-40));

    setMemoryDraftText('');
  }

  function deleteMemoryItem(id) {
    setGroupMemoryItems(prev => prev.filter(item => item.id !== id));
    setGroupChatMessages(prev => [
      ...prev,
      {
        id: `mem-del-${Date.now()}`,
        speaker: 'system',
        text: UI[lang].memoryDeleted,
        ts: new Date().toISOString()
      }
    ]);
  }

  function formatChatLines(messages) {
    return messages
      .filter(m => m.speaker !== 'system')
      .map(m => {
        const who = m.speaker === 'player' ? displayName('player') : displayName(m.speaker);
        return `${who}: ${m.text}`;
      })
      .join('\n');
  }

  async function refreshGroupChatMemory(extraMessages = [], force = false) {
    if (groupMemoryBusy) return;

    const combined = [...groupChatMessages, ...extraMessages].filter(m => m.speaker !== 'system');
    const meaningfulCount = combined.length;

    // Auto-refresh only sometimes, manual refresh always runs.
    if (!force && meaningfulCount < 10) return;
    if (!force && meaningfulCount % 6 !== 0) return;

    const transcript = formatChatLines(combined.slice(-24));
    if (!transcript.trim()) return;

    setGroupMemoryBusy(true);

    const systemPrompt = lang === 'zh'
      ? `你是群聊长期记忆整理器。请把聊天内容压缩成一段给后续角色使用的长期记忆。
要求：
- 只记录对后续对话有用的信息。
- 记录玩家提到的事实、偏好、正在聊的话题、未解决的问题、重要关系动态、玩笑梗。
- 输出 1-6 行，每行一条记忆。
- 每行格式：subject: memory
- subject 只能是 group, player, cloud, zack, tifa, aerith, barrett, sephiroth。
- 不要编造没有出现过的信息。
- 不要 markdown。`
      : `You are a long-term memory summarizer for a group chat.
Requirements:
- Keep only information useful for future replies.
- Track facts, preferences, ongoing topics, unresolved questions, relationship dynamics, and recurring jokes.
- Output 1-6 lines, one memory per line.
- Each line format: subject: memory
- subject must be one of group, player, cloud, zack, tifa, aerith, barrett, sephiroth.
- Do not invent anything.
- No markdown.`;

    const userContent = lang === 'zh'
      ? `旧记忆：${groupChatMemory || '暂无'}

最近聊天：
${transcript}

请输出更新后的长期记忆。`
      : `Old memory: ${groupChatMemory || 'None'}

Recent chat:
${transcript}

Output the updated long-term memory.`;

    try {
      const raw = await callAPIWithTimeout(
        systemPrompt,
        [{ role: 'user', content: userContent }],
        18000
      );
      const cleaned = String(raw || '')
        .replace(/```[\s]*json/gi, '')
        .replace(/```/g, '')
        .trim()
        .slice(0, lang === 'zh' ? 420 : 900);

      if (cleaned) {
        const parsedItems = parseMemoryItems(cleaned);
        upsertAutoMemoryItems(parsedItems);
        setGroupChatMemory(parsedItems.map(item => `[${memorySubjectLabel(item.subject)}] ${item.text}`).join(' / ').slice(0, lang === 'zh' ? 260 : 700));
        if (force) {
          setGroupChatMessages(prev => [
            ...prev,
            {
              id: `memory-${Date.now()}`,
              speaker: 'system',
              text: UI[lang].memoryRefreshed,
              ts: new Date().toISOString()
            }
          ]);
        }
      }
    } catch {
      if (force) {
        setGroupChatMessages(prev => [
          ...prev,
          {
            id: `memory-err-${Date.now()}`,
            speaker: 'system',
            text: lang === 'zh' ? '记忆刷新失败，可能是 API 或网络问题。' : 'Memory refresh failed. Check the API or network.',
            ts: new Date().toISOString()
          }
        ]);
      }
    } finally {
      setGroupMemoryBusy(false);
    }
  }

  function clearGroupChatMemoryOnly() {
    setGroupChatMemory('');
    setGroupMemoryItems([]);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.groupChatMemory);
      window.localStorage.removeItem(STORAGE_KEYS.groupMemoryItems);
    } catch {}
    setGroupChatMessages(prev => [
      ...prev,
      {
        id: `memory-clear-${Date.now()}`,
        speaker: 'system',
        text: UI[lang].memoryCleared,
        ts: new Date().toISOString()
      }
    ]);
  }

  function buildGroupChatSystemPrompt(isRandomEvent = false) {
    const memberNames = CHARACTER_IDS.map(id => CHAR_NAMES[lang][id]).join(', ');
    const recentChat = groupChatMessages.filter(m => m.speaker !== 'system').slice(-12).map(m => {
      const who = m.speaker === 'player' ? displayName('player') : displayName(m.speaker);
      return `${who}: ${m.text}`;
    }).join('\n');

    return lang === 'zh'
      ? `你是现代聊天软件里的群聊模拟器。群成员是：${memberNames}，以及玩家 ${displayName('player')}。
背景可以是现代日常，不必须在 FF 世界观里，但人物身世和性格要保留。

核心规则：
${RELATIONSHIP_CORE_RULES.zh.map(x => `- ${x}`).join('\n')}

玩家与每个人的关系（仅用于群聊，不影响主线故事）：
${buildPlayerRelationshipGuide(lang)}

原作角色之间的关系：
${buildCanonRelationshipGuide(['cloud', 'zack', 'tifa', 'aerith', 'barrett', 'sephiroth'], lang)}

聊天风格：
- 只用当前语言回答：中文。
- 像微信/Discord 群聊，一条消息 1-2 句。
- 不要大段解释，不要旁白，不要动作描写，不要括号心理活动。
- 不需要每个人轮流回。根据语境选择 1-4 个最应该回应的人。前端会把多个人的回复一条一条显示。
- 可以有人插话、吐槽、关心、冷场，但必须自然。
- 不要重复上一轮已经说过的话，也不要一直让同一个人回复。
- 必须参考长期记忆和最近聊天，不要忘记几轮前刚发生的事。
- 如果玩家问“刚才/上面/之前”，优先根据最近聊天和长期记忆回答。
- 如果玩家提到某个人，那个人优先回应。
- 允许偶尔出现随机事件：某个角色主动开启话题、问玩家问题、分享小事、制造轻微冲突，或把较少说话的人拉进话题。
- 如果这是随机事件模式，不要只围绕最近最活跃的几个人，优先让较少发言的人自然加入。
- Sephiroth 可以偶尔出现，但不要变成热情群友。

当前模式：${isRandomEvent ? '随机事件 / 角色主动发起话题' : '回应玩家刚才的话'}

长期记忆：
${buildStructuredMemoryContext(lang)}

最近聊天：
${recentChat || '暂无'}

只返回 1-4 行聊天消息，不要 JSON，不要 markdown，不要解释。
格式必须是：
Tifa: 在呢，怎么了？
Zack: 我在！刚才有点分神。
Aerith: 我也在啊。

只能使用这些英文 speaker 名：Cloud, Zack, Tifa, Aerith, Barret, Sephiroth。`
      : `You are a modern messaging app group chat simulator. Members: ${memberNames}, plus player ${displayName('player')}.
The setting can be modern and casual, not necessarily in the FF world, but keep their backstories and personalities.

Core rules:
${RELATIONSHIP_CORE_RULES.en.map(x => `- ${x}`).join('\n')}

Player relationships (group chat only; does not affect the main story):
${buildPlayerRelationshipGuide(lang)}

Canon relationships:
${buildCanonRelationshipGuide(['cloud', 'zack', 'tifa', 'aerith', 'barrett', 'sephiroth'], lang)}

Chat style:
- Reply only in the current language: English.
- Like WeChat/Discord. Each message is 1-2 sentences.
- No long explanations, narration, action descriptions, or parenthetical inner thoughts.
- Not everyone needs to reply. Choose 1-4 characters who should respond. The frontend will display multiple replies one by one.
- Characters may occasionally start a random event: ask the player something, share a small daily detail, create light tension, or pull quieter members into the topic.
- Do not repeat the same previous reply, and do not always let the same person answer.
- If this is random-event mode, do not only use the most recently active characters. Let quieter members join naturally.
- If the player mentions someone, that person should usually respond.
- Sephiroth may appear occasionally, but not as a cheerful group member.

Current mode: ${isRandomEvent ? 'random event / character-initiated topic' : 'replying to the player'}

Long-term memory:
${buildStructuredMemoryContext(lang)}

Recent chat:
${recentChat || 'None'}

Return 1-4 chat lines only. Do not return JSON, markdown, or explanations.
Required format:
Tifa: I'm here. What's up?
Zack: I'm here too, just got distracted.
Aerith: Same here.

Only use these English speaker names: Cloud, Zack, Tifa, Aerith, Barret, Sephiroth.`;
  }

  async function sendGroupChat() {
    const text = groupChatInput.trim();
    if (!text || groupChatBusy) return;

    const playerMsg = {
      id: `p-${Date.now()}`,
      speaker: 'player',
      text,
      ts: new Date().toISOString()
    };

    setGroupChatInput('');
    setGroupChatMessages(prev => [...prev, playerMsg]);
    setGroupChatBusy(true);

    if (groupRequestTimerRef.current) clearTimeout(groupRequestTimerRef.current);
    groupRequestTimerRef.current = setTimeout(() => {
      setGroupChatBusy(false);
      setGroupChatMessages(prev => [
        ...prev,
        {
          id: `timeout-${Date.now()}`,
          speaker: 'system',
          text: UI[lang].chatTimeout,
          ts: new Date().toISOString()
        }
      ]);
    }, 32000);

    try {
      const raw = await callAPIWithTimeout(
        buildGroupChatSystemPrompt(false),
        [{ role: 'user', content: lang === 'zh' ? `玩家刚说：${text}` : `Player just said: ${text}` }],
        28000
      );
      const replies = parseGroupReplies(raw);
      const next = replies.length ? replies : [{
        speaker: 'tifa',
        text: lang === 'zh' ? '我在。刚才可能卡了一下，你再说一遍？' : 'I’m here. It may have lagged for a second. Can you say that again?'
      }];

      await appendGroupRepliesSequentially(next, { baseDelay: 650, jitter: 700 });
      refreshGroupChatMemory([playerMsg, ...next.map((r, idx) => ({
        id: `mem-r-${Date.now()}-${idx}`,
        speaker: r.speaker,
        text: r.text,
        ts: new Date().toISOString()
      }))], false);
    } catch {
      setGroupChatMessages(prev => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          speaker: 'system',
          text: lang === 'zh' ? '群聊暂时断线了，可能是 API 或网络问题。' : 'The group chat disconnected. Check the API or network.',
          ts: new Date().toISOString()
        }
      ]);
    } finally {
      if (groupRequestTimerRef.current) {
        clearTimeout(groupRequestTimerRef.current);
        groupRequestTimerRef.current = null;
      }
      setGroupChatBusy(false);
    }
  }

  function resetStoryToTitle() {
    if (typeRef.current) clearInterval(typeRef.current);
    setPhase('nameInput');
    setDisplayText('');
    setSpeaker('');
    setPresentChars([]);
    setActiveChar(null);
    setOptions([]);
    setFreeInput('');
    setHistory([]);
    setCurrentScene(null);
    setStoryStep(0);
    setShowFreeInput(false);
    setBusy(false);
    setPendingDialogue(null);
    setEndingMeta(null);
    setStoryLog([]);
    setStoryReview(null);
    setShowReview(false);
    setReviewTab('novel');
  }

  function startFreshGroupChat() {
    const name = (playerName || draftPlayerName || 'Joy').trim();
    setPlayerName(name);
    setDraftPlayerName(name);
    setGroupSetupTouched(true);
    const welcome = {
      id: `sys-${Date.now()}`,
      speaker: 'system',
      text: lang === 'zh'
        ? `${name} 加入了群聊。关系设定已生效，可以开始聊天。`
        : `${name} joined the group chat. Relationship settings are active.`,
      ts: new Date().toISOString()
    };
    setGroupChatMessages([welcome]);
    try {
      window.localStorage.setItem(STORAGE_KEYS.groupChatMessages, JSON.stringify([welcome]));
    } catch {}
    setHasSavedChat(true);
    setScreenMode('groupChat');
    setTimeout(() => chatInputRef.current?.focus(), 100);
  }

  function clearGroupChatHistory() {
    setGroupChatMessages([]);
    setHasSavedChat(false);
    setGroupChatMemory('');
    setGroupMemoryItems([]);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.groupChatMessages);
      window.localStorage.removeItem(STORAGE_KEYS.groupChatMemory);
      window.localStorage.removeItem(STORAGE_KEYS.groupMemoryItems);
    } catch {}
  }

  function resetGroupChatConnection() {
    if (groupRequestTimerRef.current) {
      clearTimeout(groupRequestTimerRef.current);
      groupRequestTimerRef.current = null;
    }
    setGroupChatBusy(false);
    setGroupChatMessages(prev => [
      ...prev,
      {
        id: `reset-${Date.now()}`,
        speaker: 'system',
        text: lang === 'zh' ? '群聊连接状态已重置。' : 'Group chat connection state was reset.',
        ts: new Date().toISOString()
      }
    ]);
  }


  async function triggerRandomGroupEvent() {
    if (groupChatBusy) return;
    const promptText = lang === 'zh'
      ? '请生成一个自然的群聊随机事件或主动话题。可以是某个角色突然问玩家一句话、分享一个日常小事、提到一个小冲突、或者有人把另一个人拉进话题。不要依赖玩家刚才说的话。'
      : 'Generate a natural group-chat random event or spontaneous topic. A character may ask the player something, share a casual detail, mention a small conflict, or pull another character into the conversation. Do not depend on the player\'s last message.';

    const eventMsg = {
      id: `event-${Date.now()}`,
      speaker: 'system',
      text: lang === 'zh' ? '一个新的群聊事件被触发。' : 'A new group chat event was triggered.',
      ts: new Date().toISOString()
    };

    setGroupChatMessages(prev => [...prev, eventMsg]);
    setGroupChatBusy(true);

    if (groupRequestTimerRef.current) clearTimeout(groupRequestTimerRef.current);
    groupRequestTimerRef.current = setTimeout(() => {
      setGroupChatBusy(false);
      setGroupChatMessages(prev => [
        ...prev,
        {
          id: `timeout-${Date.now()}`,
          speaker: 'system',
          text: UI[lang].chatTimeout,
          ts: new Date().toISOString()
        }
      ]);
    }, 32000);

    try {
      const raw = await callAPIWithTimeout(
        buildGroupChatSystemPrompt(true),
        [{ role: 'user', content: promptText }],
        28000
      );
      const replies = parseGroupReplies(raw);
      const next = replies.length ? replies : [{
        speaker: 'aerith',
        text: lang === 'zh' ? '我突然想到，我们是不是该给这个群起个更像样的名字？' : 'I just realized this group needs a better name.'
      }];

      await appendGroupRepliesSequentially(next, { baseDelay: 760, jitter: 800 });
      refreshGroupChatMemory(next.map((r, idx) => ({
        id: `mem-event-${Date.now()}-${idx}`,
        speaker: r.speaker,
        text: r.text,
        ts: new Date().toISOString()
      })), false);
    } catch {
      setGroupChatMessages(prev => [
        ...prev,
        {
          id: `event-err-${Date.now()}`,
          speaker: 'system',
          text: lang === 'zh' ? '随机事件生成失败，可能是 API 或网络问题。' : 'Random event failed. Check the API or network.',
          ts: new Date().toISOString()
        }
      ]);
    } finally {
      if (groupRequestTimerRef.current) {
        clearTimeout(groupRequestTimerRef.current);
        groupRequestTimerRef.current = null;
      }
      setGroupChatBusy(false);
    }
  }


  function ffPanelStyle(extra = {}) {
    return {
      background: 'linear-gradient(180deg, rgba(7,17,42,0.94) 0%, rgba(4,11,30,0.98) 100%)',
      border: '1px solid rgba(140,190,255,0.28)',
      borderRadius: 20,
      boxShadow: '0 20px 60px rgba(0,0,0,0.42), inset 0 1px 0 rgba(255,255,255,0.04)',
      backdropFilter: 'blur(12px)',
      ...extra
    };
  }

  function ffInputStyle(extra = {}) {
    return {
      background: 'linear-gradient(180deg, rgba(13,25,54,0.92), rgba(8,18,42,0.98))',
      border: '1px solid rgba(138,185,255,0.26)',
      color: '#edf5ff',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 14,
      padding: '12px 14px',
      borderRadius: 14,
      outline: 'none',
      boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.03)',
      ...extra
    };
  }

  function optionButtonStyle(disabled = false) {
    return {
      background: disabled
        ? 'rgba(44,81,165,0.12)'
        : 'linear-gradient(180deg, rgba(44,81,165,0.18), rgba(18,34,76,0.35))',
      border: '1px solid rgba(124,178,255,0.38)',
      color: '#eef6ff',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 15,
      padding: '12px 16px',
      textAlign: 'left',
      cursor: disabled ? 'default' : 'pointer',
      borderRadius: 14,
      boxShadow: disabled ? 'none' : '0 8px 18px rgba(0,0,0,0.16)',
      lineHeight: 1.55,
      transition: 'all 0.2s ease'
    };
  }

  function renderTopBar() {
    return (
      <div style={{ position: 'relative', zIndex: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '12px 18px', background: 'linear-gradient(180deg, rgba(7,19,49,0.96), rgba(5,14,34,0.88))', borderBottom: '1px solid rgba(160,205,255,0.18)', boxShadow: '0 10px 28px rgba(0,0,0,0.24)', flexShrink: 0, backdropFilter: 'blur(14px)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 18, letterSpacing: 1.4, color: '#eef6ff', whiteSpace: 'nowrap', maxWidth: '42vw', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            FINAL FANTASY VII
          </div>
          <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, letterSpacing: 2.4, color: '#9ac7ff', whiteSpace: 'nowrap', maxWidth: '42vw', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            ⬡ {UI[lang].title}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button onClick={() => setScreenMode('story')} style={topButtonStyle(screenMode === 'story')}>{UI[lang].storyMode}</button>
          <button onClick={openGroupSetup} style={groupTopButtonStyle(screenMode !== 'story')}>{UI[lang].groupChat}</button>
          {['zh', 'en'].map(l => (
            <button key={l} onClick={() => switchLang(l)} style={topButtonStyle(lang === l)}>{l === 'zh' ? '中文' : 'EN'}</button>
          ))}
          <button onClick={resetStoryToTitle} style={topButtonStyle(false)}>{UI[lang].resetStory}</button>
        </div>
      </div>
    );
  }

  function topButtonStyle(active) {
    return {
      background: active ? 'linear-gradient(180deg, rgba(87,142,255,0.32), rgba(55,102,209,0.18))' : 'rgba(255,255,255,0.03)',
      border: `1px solid ${active ? 'rgba(162,208,255,0.72)' : 'rgba(124,178,255,0.22)'}`,
      color: active ? '#f4f9ff' : '#9bb7de',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 10,
      padding: '7px 11px',
      cursor: 'pointer',
      letterSpacing: 1.1,
      borderRadius: 999,
      boxShadow: active ? '0 8px 20px rgba(70,126,255,0.18)' : 'none'
    };
  }

  function groupTopButtonStyle(active) {
    return {
      background: active ? 'linear-gradient(135deg, rgba(77,232,232,0.28), rgba(91,145,255,0.35))' : 'linear-gradient(135deg, rgba(77,232,232,0.16), rgba(91,145,255,0.10))',
      border: `1px solid ${active ? '#d3f6ff' : 'rgba(77,232,232,0.55)'}`,
      color: active ? '#ffffff' : '#d8fbff',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 12,
      padding: '9px 15px',
      cursor: 'pointer',
      letterSpacing: 1.2,
      borderRadius: 999,
      boxShadow: active ? '0 12px 24px rgba(77,232,232,0.16), 0 0 22px rgba(124,178,255,0.22)' : '0 8px 18px rgba(77,232,232,0.10)'
    };
  }

  function renderNameInput() {
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 24 }}>
        <div style={ffPanelStyle({ width: 'min(560px, 92vw)', padding: 30, position: 'relative', overflow: 'hidden' })}>
          <div style={{ fontFamily: "'Cinzel', serif", fontSize: 26, letterSpacing: 2, color: '#eaf4ff', marginBottom: 10 }}>
            {lang === 'zh' ? '输入你的名字' : 'Enter Your Name'}
          </div>
          <div style={{ color: '#9fbde7', lineHeight: 1.7, marginBottom: 20, fontSize: 14 }}>
            {lang === 'zh' ? '这个名字会用于主线故事和群聊。你只控制自己，其他角色会根据关系和剧情回应你。' : 'This name will be used in the story and group chat. You only control yourself; other characters respond based on relationships and context.'}
          </div>
          <input
            value={draftPlayerName}
            onChange={e => setDraftPlayerName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && beginStory()}
            placeholder={UI[lang].namePlaceholder}
            maxLength={24}
            style={ffInputStyle({
              width: '100%',
              fontSize: 16,
              marginBottom: 14
            })}
          />
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={beginStory} style={primaryButtonStyle()}>{UI[lang].start}</button>
            <button onClick={openGroupSetup} style={secondaryButtonStyle()}>{UI[lang].groupChat}</button>
          </div>
        </div>
      </div>
    );
  }


  async function generateStoryReview(force = false) {
    if (storyReview && !force) {
      setShowReview(true);
      return;
    }

    setReviewBusy(true);
    setShowReview(true);

    const plainLog = buildPlainStoryLog();
    const finalCast = endingMeta?.finalCast?.map(id => displayName(id)).join(', ') || '';
    const playerLabel = displayName('player');

    const systemPrompt = lang === 'zh'
      ? `你是互动小说结局复盘引擎。请根据玩家完整旅程，生成小说式回顾、玩家人物画像和选择总结。

非常重要：
- 必须返回严格 JSON。
- 不要 markdown。
- 不要在 JSON 外写任何解释。
- 长文本请放进数组，不要在单个字符串里写很多换行。
- 每个数组元素是一段自然文本。

内容要求：
- novelParagraphs: 4-7 段，像短篇小说梗概，有起承转合，不要流水账。
- profileParagraphs: 3-5 段，分析玩家角色的性格、行动模式、关系倾向、关键选择、成长弧线。
- choiceSummary: 3-6 个关键选择或行为，以及它们如何影响故事。
- characterDimensions: 给出叙事角色维度。MBTI 只是“倾向标签”，不是心理诊断。
- 不要说“作为AI”。

返回格式：
{"novelTitle":"标题","novelParagraphs":["段落1","段落2"],"profileTitle":"人物画像标题","profileParagraphs":["段落1","段落2"],"traits":["特质1","特质2","特质3"],"relationshipSummary":"玩家与主要角色关系总结","choiceSummary":[{"choice":"选择/行为","impact":"影响"}],"characterDimensions":{"mbtiLike":"INFJ 倾向","alignment":"混乱善良","agencyStyle":"主动推进型","relationshipStyle":"关系驱动","conflictStyle":"正面对抗","decisionBias":"情感与直觉并重","riskLevel":"中等风险承受"},"endingReflection":"结局反思，2-3句"}`
      : `You are an interactive fiction ending review engine. Generate a novel-like story review, player character profile, and choice summary.

Very important:
- Return strict JSON only.
- No markdown.
- No text outside the JSON.
- Put long text into arrays. Do not put many line breaks inside one string.
- Each array item should be one natural paragraph.

Content requirements:
- novelParagraphs: 4-7 paragraphs with a clear story arc, not a dry log.
- profileParagraphs: 3-5 paragraphs analyzing the player's personality, behavior pattern, relationship style, key choices, and growth arc.
- choiceSummary: 3-6 key choices/actions and how they shaped the story.
- characterDimensions: give narrative character dimensions. MBTI is only a roleplay-style tendency label, not a psychological diagnosis.
- Do not say "as an AI."

Return format:
{"novelTitle":"title","novelParagraphs":["paragraph1","paragraph2"],"profileTitle":"character profile title","profileParagraphs":["paragraph1","paragraph2"],"traits":["trait1","trait2","trait3"],"relationshipSummary":"summary of player relationships with main characters","choiceSummary":[{"choice":"choice/action","impact":"impact"}],"characterDimensions":{"mbtiLike":"INFJ leaning","alignment":"Chaotic Good","agencyStyle":"Proactive driver","relationshipStyle":"Relationship-driven","conflictStyle":"Direct confrontation","decisionBias":"Emotion and intuition balanced","riskLevel":"Moderate risk tolerance"},"endingReflection":"ending reflection, 2-3 sentences"}`;

    const userContent = lang === 'zh'
      ? `玩家名：${playerLabel}
结局：${endingMeta?.endingTitle || ''}
结局基调：${endingMeta?.endingTone || ''}
最终同伴：${finalCast}

完整故事记录：
${plainLog || '没有记录到 storyLog。请基于结局信息生成简短总结。'}`
      : `Player name: ${playerLabel}
Ending: ${endingMeta?.endingTitle || ''}
Ending tone: ${endingMeta?.endingTone || ''}
Final cast: ${finalCast}

Full story log:
${plainLog || 'No storyLog was recorded. Generate a brief review from the ending information.'}`;

    try {
      const raw = await callAPI(systemPrompt, [{ role: 'user', content: userContent }]);
      const parsed = safeJsonObject(raw);
      const normalized = normalizeReviewData(parsed, lang, playerLabel, plainLog);

      const hasUsefulContent =
        normalized.novelText.trim() ||
        normalized.playerProfile.trim() ||
        normalized.choiceSummary.length > 0;

      if (!hasUsefulContent) throw new Error('Empty review payload');

      setStoryReview(normalized);
    } catch {
      setStoryReview(buildDeterministicReviewFallback({
        lang,
        playerLabel,
        storyLog,
        endingMeta,
        plainLog,
        finalCastNames: finalCast
      }));
    } finally {
      setReviewBusy(false);
    }
  }

  function renderParagraphs(text) {
    return String(text || '').split(/\n{2,}|\n/).filter(Boolean).map((p, i) => (
      <p key={i} style={{ marginBottom: 12, lineHeight: 1.75 }}>{p}</p>
    ));
  }

  function renderStoryReviewPanel() {
    if (!showReview) return null;

    const tabs = [
      { id: 'novel', label: UI[lang].novelTab },
      { id: 'dimensions', label: UI[lang].dimensionsTab },
      { id: 'choices', label: UI[lang].choicesTab }
    ];

    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.62)', display: 'grid', placeItems: 'center', padding: 18 }}>
        <div style={ffPanelStyle({ width: 'min(920px, 96vw)', height: 'min(760px, 90vh)', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 80px rgba(0,0,0,0.55)' })}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(124,178,255,0.22)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 21, color: '#eaf4ff' }}>{UI[lang].reviewTitle}</div>
              <div style={{ color: '#8fb5e8', fontSize: 12, marginTop: 4 }}>
                {endingMeta?.endingTitle || ''} · {displayName('player')}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button onClick={() => generateStoryReview(true)} disabled={reviewBusy} style={secondaryButtonStyle()}>{UI[lang].regenerateReview}</button>
              <button onClick={() => setShowReview(false)} style={secondaryButtonStyle()}>{lang === 'zh' ? '关闭' : 'Close'}</button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8, padding: '12px 18px', borderBottom: '1px solid rgba(124,178,255,0.16)', flexShrink: 0, flexWrap: 'wrap' }}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setReviewTab(tab.id)} style={reviewTab === tab.id ? primaryButtonStyle() : secondaryButtonStyle()}>
                {tab.label}
              </button>
            ))}
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', color: '#dcecff', fontFamily: reviewTab === 'novel' ? "'Cinzel', serif" : "'Share Tech Mono', monospace" }}>
            {reviewBusy && (
              <div style={{ color: '#9fefff', fontFamily: "'Share Tech Mono', monospace" }}>{UI[lang].generatingReview}</div>
            )}

            {!reviewBusy && storyReview && reviewTab === 'novel' && (
              <div>
                <h2 style={{ color: '#ffffff', marginBottom: 16, fontSize: 24 }}>{storyReview.novelTitle}</h2>
                <div style={{ fontSize: 16 }}>{renderParagraphs(storyReview.novelText)}</div>
                {storyReview.endingReflection && (
                  <div style={{ marginTop: 18, padding: 14, border: '1px solid rgba(124,178,255,0.25)', borderRadius: 14, background: 'rgba(124,178,255,0.08)', fontFamily: "'Share Tech Mono', monospace", lineHeight: 1.7 }}>
                    {storyReview.endingReflection}
                  </div>
                )}
              </div>
            )}

            {!reviewBusy && storyReview && reviewTab === 'dimensions' && (
              <div>
                <h2 style={{ color: '#ffffff', marginBottom: 14 }}>{UI[lang].dimensionsTab}</h2>
                <div style={{ color: '#8fb5e8', fontSize: 12, lineHeight: 1.6, marginBottom: 14 }}>
                  {lang === 'zh'
                    ? '这些是基于主线选择生成的叙事角色标签，不是心理学诊断。别让网页小游戏给人类盖章，世界已经够荒唐了。'
                    : 'These are narrative roleplay labels based on main-story choices, not psychological diagnoses.'}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
                  {Object.entries(storyReview.characterDimensions || {}).map(([key, value]) => {
                    const labels = lang === 'zh'
                      ? {
                          mbtiLike: 'MBTI 倾向',
                          alignment: '阵营倾向',
                          agencyStyle: '行动风格',
                          relationshipStyle: '关系风格',
                          conflictStyle: '冲突处理',
                          decisionBias: '决策偏好',
                          riskLevel: '风险承受'
                        }
                      : {
                          mbtiLike: 'MBTI-like Type',
                          alignment: 'Alignment',
                          agencyStyle: 'Agency Style',
                          relationshipStyle: 'Relationship Style',
                          conflictStyle: 'Conflict Style',
                          decisionBias: 'Decision Bias',
                          riskLevel: 'Risk Level'
                        };
                    return (
                      <div key={key} style={{ padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,178,255,0.18)' }}>
                        <div style={{ color: '#9fefff', fontSize: 12, marginBottom: 8 }}>{labels[key] || key}</div>
                        <div style={{ color: '#eaf4ff', lineHeight: 1.55 }}>{String(value)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {!reviewBusy && storyReview && reviewTab === 'choices' && (
              <div>
                <h2 style={{ color: '#ffffff', marginBottom: 14 }}>{UI[lang].choicesTab}</h2>
                <div style={{ display: 'grid', gap: 12 }}>
                  {storyReview.choiceSummary.length > 0 ? storyReview.choiceSummary.map((item, i) => (
                    <div key={i} style={{ padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,178,255,0.18)' }}>
                      <div style={{ color: '#eaf4ff', marginBottom: 8 }}>▸ {item.choice}</div>
                      <div style={{ color: '#a9c8f5', lineHeight: 1.65 }}>{item.impact}</div>
                    </div>
                  )) : (
                    <div style={{ color: '#a9c8f5' }}>{lang === 'zh' ? '暂无选择总结。' : 'No choice summary available.'}</div>
                  )}
                </div>
              </div>
            )}

            {!reviewBusy && !storyReview && (
              <div style={{ color: '#a9c8f5' }}>{lang === 'zh' ? '还没有生成故事回顾。' : 'No story review generated yet.'}</div>
            )}
          </div>
        </div>
      </div>
    );
  }


  function primaryButtonStyle() {
    return {
      background: 'linear-gradient(135deg, rgba(99,156,255,0.38), rgba(77,232,232,0.20))',
      border: '1px solid rgba(176,216,255,0.72)',
      color: '#f3f9ff',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 13,
      padding: '10px 16px',
      cursor: 'pointer',
      letterSpacing: 1.05,
      borderRadius: 999,
      boxShadow: '0 12px 26px rgba(25,63,140,0.30), inset 0 1px 0 rgba(255,255,255,0.08)',
      transition: 'all 0.2s ease'
    };
  }

  function secondaryButtonStyle() {
    return {
      background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.02))',
      border: '1px solid rgba(124,178,255,0.25)',
      color: '#b9d1f4',
      fontFamily: "'Share Tech Mono', monospace",
      fontSize: 13,
      padding: '10px 16px',
      cursor: 'pointer',
      letterSpacing: 1,
      borderRadius: 999,
      boxShadow: '0 8px 22px rgba(0,0,0,0.12)',
      transition: 'all 0.2s ease'
    };
  }

  function renderStoryScreen() {
    if (phase === 'nameInput') return renderNameInput();

    const isLoading = phase === 'loading';

    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 18, padding: '18px 18px 8px', flexWrap: 'nowrap', overflowX: 'auto', flexShrink: 0 }}>
          {presentChars.filter(id => id === 'player' || CHARACTER_IDS.includes(id)).map(id => (
            <div key={id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, opacity: activeChar === id ? 1 : (activeChar ? 0.45 : 0.85), transition: 'all 0.4s' }}>
              <div style={{ width: 92, height: 92, border: `2px solid ${activeChar === id ? (CHAR_COLORS[id] || '#7ec3ff') : 'rgba(124,178,255,0.2)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(7,17,39,0.95)', borderRadius: 18, overflow: 'hidden' }}>
                <img src={CHAR_IMAGES[id]} alt={displayName(id)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }} />
              </div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 10, letterSpacing: 1.5, color: activeChar === id ? (CHAR_COLORS[id] || '#99b9ff') : '#99b9ff', textAlign: 'center', width: 84, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {lang === 'zh' ? CHAR_NAMES.zh[id] : CHAR_NAMES.en[id]}
              </div>
            </div>
          ))}
        </div>

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, padding: '0 16px 16px', gap: 10 }}>
          <div style={ffPanelStyle({ padding: '18px 20px', minHeight: 152, flexShrink: 0, border: '1px solid rgba(150,205,255,0.44)', boxShadow: '0 18px 44px rgba(0,0,0,0.28), inset 0 0 0 1px rgba(255,255,255,0.03)' })}>
            {isLoading ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#4de8e8', animation: 'pulse 1s infinite' }} />
                <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 12, color: '#4de8e8', letterSpacing: 2 }}>{loadingMsg}</span>
              </div>
            ) : (
              <>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 12, letterSpacing: 2, color: speakerColor, marginBottom: 10, textTransform: 'uppercase', background: 'rgba(77,149,255,0.1)', padding: '4px 8px', borderRadius: 4, border: '1px solid rgba(124,178,255,0.3)', display: 'inline-block' }}>
                  {speaker}
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 16, lineHeight: 1.8, color: '#e9f2ff' }}>
                  {displayText}
                  {phase === 'dialogue' && <span style={{ animation: 'blink 1s infinite', color: '#a6d4ff' }}>▌</span>}
                </div>
              </>
            )}
          </div>

          <div style={ffPanelStyle({ padding: '14px 16px', minHeight: 140, flexShrink: 0, border: '1px solid rgba(134,187,255,0.40)' })}>
            {!isLoading && phase === 'narrationPause' && (
              <button onClick={handleNarrationContinue} style={primaryButtonStyle()}>{UI[lang].continueHint}</button>
            )}

            {!isLoading && phase === 'ended' && endingMeta && (
              <div style={{ display: 'grid', gap: 10 }}>
                <div style={{ fontSize: 18, color: '#eaf4ff', fontFamily: "'Cinzel', serif" }}>
                  {lang === 'zh' ? '故事终了' : 'Story Complete'} · {endingMeta.endingTitle}
                </div>
                <div style={{ color: '#b7cef5', lineHeight: 1.7 }}>{endingMeta.endingSummary}</div>
                <div style={{ color: '#8fb5e8', fontSize: 13 }}>
                  {lang === 'zh' ? '最终同伴：' : 'Final cast: '}
                  {endingMeta.finalCast.map(id => displayName(id)).join(' / ')}
                </div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <button onClick={() => generateStoryReview(false)} style={primaryButtonStyle()}>{UI[lang].viewReview}</button>
                  <button onClick={() => startGame(lang, playerName)} style={secondaryButtonStyle()}>{lang === 'zh' ? '用这个名字再来一次' : 'Restart with this name'}</button>
                  <button onClick={resetStoryToTitle} style={secondaryButtonStyle()}>{lang === 'zh' ? '返回标题页' : 'Back to title'}</button>
                </div>
              </div>
            )}

            {!isLoading && options.length > 0 && phase === 'options' && (
              <>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: 9, letterSpacing: 3, color: 'rgba(154,199,255,0.55)', marginBottom: 10, textTransform: 'uppercase' }}>
                  {UI[lang].chooseLabel}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {options.map((opt, i) => (
                    <button key={`${opt.text}-${i}`} onClick={() => handleOption(opt)} disabled={busy} style={optionButtonStyle(busy)}>
                      ▸ {opt.text}
                    </button>
                  ))}
                </div>
              </>
            )}

            {showFreeInput && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  ref={inputRef}
                  value={freeInput}
                  onChange={e => setFreeInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleFreeInput()}
                  placeholder={UI[lang].inputPlaceholder}
                  maxLength={140}
                  style={ffInputStyle({ flex: 1 })}
                />
                <button onClick={handleFreeInput} disabled={busy || !freeInput.trim()} style={primaryButtonStyle()}>{UI[lang].send}</button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  function renderGroupSetupScreen() {
    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 18, overflow: 'hidden' }}>
        <div style={ffPanelStyle({ width: 'min(760px, 94vw)', maxHeight: 'calc(100dvh - 110px)', display: 'flex', flexDirection: 'column', overflow: 'hidden' })}>
          <div style={{ padding: '18px 20px', borderBottom: '1px solid rgba(124,178,255,0.24)', flexShrink: 0 }}>
            <div style={{ fontFamily: "'Cinzel', serif", fontSize: 20, color: '#eaf4ff', marginBottom: 8 }}>{UI[lang].setupTitle}</div>
            <div style={{ color: '#9fbde7', fontSize: 13, lineHeight: 1.6 }}>{UI[lang].relationHint}</div>
            {hasSavedChat && (
              <div style={{ marginTop: 12, padding: '10px 12px', background: 'rgba(77,232,232,0.08)', border: '1px solid rgba(77,232,232,0.22)', borderRadius: 10, color: '#bff8ff', fontSize: 12 }}>
                {UI[lang].saveNotice}
              </div>
            )}
          </div>

          <div style={{ padding: 18, overflowY: 'auto', flex: 1 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12 }}>
              {CHARACTER_IDS.map(id => (
                <div key={id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: 12, background: 'linear-gradient(180deg, rgba(255,255,255,0.05), rgba(255,255,255,0.025))', border: '1px solid rgba(124,178,255,0.18)', borderRadius: 18, boxShadow: '0 10px 24px rgba(0,0,0,0.12)' }}>
                  <img
                    src={CHAR_IMAGES[id]}
                    alt={displayName(id)}
                    style={{ width: 48, height: 48, objectFit: 'cover', objectPosition: 'center', borderRadius: 12, border: `1px solid ${CHAR_COLORS[id] || '#7ec3ff'}`, background: 'rgba(7,17,39,0.95)' }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: '#eaf4ff', fontSize: 14, marginBottom: 6 }}>{displayName(id)}</div>
                    <select
                      value={playerRelations[id]}
                      onChange={e => setPlayerRelations(prev => ({ ...prev, [id]: e.target.value }))}
                      style={{ width: '100%', background: 'rgba(7,17,39,0.95)', color: '#dcecff', border: '1px solid rgba(124,178,255,0.32)', borderRadius: 8, padding: '8px 10px', outline: 'none' }}
                    >
                      {RELATIONSHIP_OPTIONS[lang].map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: '14px 18px', borderTop: '1px solid rgba(124,178,255,0.24)', display: 'flex', justifyContent: 'space-between', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}>
            <button onClick={backToStory} style={secondaryButtonStyle()}>{UI[lang].backStory}</button>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              {hasSavedChat && <button onClick={enterGroupChat} style={secondaryButtonStyle()}>{UI[lang].continueSaved}</button>}
              {hasSavedChat && <button onClick={clearGroupChatHistory} style={secondaryButtonStyle()}>{UI[lang].clearSaved}</button>}
              <button onClick={startFreshGroupChat} style={primaryButtonStyle()}>{UI[lang].startChat}</button>
            </div>
          </div>
        </div>
      </div>
    );
  }


  function renderMemoryManagerPanel() {
    if (!memoryPanelOpen) return null;

    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 70, background: 'rgba(0,0,0,0.62)', display: 'grid', placeItems: 'center', padding: 16 }}>
        <div style={ffPanelStyle({ width: 'min(860px, 96vw)', height: 'min(720px, 88vh)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 24px 80px rgba(0,0,0,0.55)' })}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid rgba(124,178,255,0.22)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexShrink: 0 }}>
            <div>
              <div style={{ fontFamily: "'Cinzel', serif", fontSize: 21, color: '#eaf4ff' }}>{UI[lang].memoryManagerTitle}</div>
              <div style={{ color: '#8fb5e8', fontSize: 12, marginTop: 4 }}>
                {lang === 'zh' ? '这些记忆只影响群聊，不影响主线故事。' : 'These memories only affect group chat, not the main story.'}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button onClick={() => refreshGroupChatMemory([], true)} disabled={groupMemoryBusy || groupChatBusy} style={secondaryButtonStyle()}>
                {groupMemoryBusy ? (lang === 'zh' ? '刷新中…' : 'Refreshing…') : UI[lang].refreshMemory}
              </button>
              <button onClick={clearGroupChatMemoryOnly} style={secondaryButtonStyle()}>{UI[lang].clearMemory}</button>
              <button onClick={() => setMemoryPanelOpen(false)} style={secondaryButtonStyle()}>{UI[lang].close}</button>
            </div>
          </div>

          <div style={{ padding: 16, borderBottom: '1px solid rgba(124,178,255,0.18)', display: 'grid', gridTemplateColumns: 'minmax(150px, 220px) 1fr auto', gap: 10, flexShrink: 0 }}>
            <select
              value={memoryDraftSubject}
              onChange={e => setMemoryDraftSubject(e.target.value)}
              style={{ background: 'rgba(7,17,39,0.95)', color: '#dcecff', border: '1px solid rgba(124,178,255,0.32)', borderRadius: 10, padding: '10px 12px', outline: 'none' }}
            >
              {getMemorySubjects().map(subject => (
                <option key={subject} value={subject}>{memorySubjectLabel(subject)}</option>
              ))}
            </select>
            <input
              value={memoryDraftText}
              onChange={e => setMemoryDraftText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addManualMemory()}
              placeholder={UI[lang].memoryPlaceholder}
              maxLength={220}
              style={{ background: 'rgba(90,136,255,0.08)', border: '1px solid rgba(124,178,255,0.25)', color: '#e7f1ff', fontFamily: "'Share Tech Mono', monospace", fontSize: 13, padding: '10px 12px', borderRadius: 10, outline: 'none' }}
            />
            <button onClick={addManualMemory} disabled={!memoryDraftText.trim()} style={{ ...primaryButtonStyle(), opacity: memoryDraftText.trim() ? 1 : 0.5 }}>
              {UI[lang].addMemory}
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: 18 }}>
            {groupMemoryItems.length === 0 && !groupChatMemory && (
              <div style={{ color: '#9fbde7', lineHeight: 1.7 }}>{UI[lang].noMemories}</div>
            )}

            {groupChatMemory && (
              <div style={{ marginBottom: 14, padding: 14, borderRadius: 14, background: 'rgba(77,232,232,0.08)', border: '1px solid rgba(77,232,232,0.22)' }}>
                <div style={{ color: '#9fefff', fontSize: 12, marginBottom: 8 }}>{lang === 'zh' ? '当前摘要' : 'Current Summary'}</div>
                <div style={{ color: '#eaf4ff', lineHeight: 1.65 }}>{groupChatMemory}</div>
              </div>
            )}

            <div style={{ display: 'grid', gap: 10 }}>
              {groupMemoryItems.map(item => (
                <div key={item.id} style={{ padding: 14, borderRadius: 14, background: item.source === 'manual' ? 'rgba(91,145,255,0.10)' : 'rgba(255,255,255,0.05)', border: '1px solid rgba(124,178,255,0.18)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ color: '#9fefff', fontSize: 12, marginBottom: 7 }}>
                        {memorySubjectLabel(item.subject)} · {item.source === 'manual' ? (lang === 'zh' ? '手动' : 'manual') : (lang === 'zh' ? '自动' : 'auto')}
                      </div>
                      <div style={{ color: '#eaf4ff', lineHeight: 1.65, wordBreak: 'break-word' }}>{item.text}</div>
                    </div>
                    <button onClick={() => deleteMemoryItem(item.id)} style={{ ...secondaryButtonStyle(), flexShrink: 0 }}>
                      {UI[lang].deleteMemory}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderGroupChatScreen() {
    const name = playerName || draftPlayerName || 'Joy';

    return (
      <div style={{ height: '100%', display: 'grid', placeItems: 'center', padding: 14, overflow: 'hidden' }}>
        <div style={ffPanelStyle({ width: 'min(800px, 95vw)', height: 'calc(100dvh - 104px)', display: 'flex', flexDirection: 'column', overflow: 'hidden', borderRadius: 24, boxShadow: '0 28px 80px rgba(0,0,0,0.45)' })}>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid rgba(124,178,255,0.22)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexShrink: 0 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ color: '#eaf4ff', fontSize: 16, fontWeight: 700 }}>
                {lang === 'zh' ? '第七天堂群聊' : 'Seventh Heaven Group Chat'}
              </div>
              <div style={{ color: '#8fb5e8', fontSize: 12, marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {name} · Cloud · Zack · Tifa · Aerith · Barret · Sephiroth
              </div>
              {groupChatMemory && (
                <div style={{ color: '#6ee7f5', fontSize: 11, marginTop: 4, maxWidth: 520, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {lang === 'zh' ? '记忆：' : 'Memory: '}{groupChatMemory}
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
              <button onClick={triggerRandomGroupEvent} disabled={groupChatBusy || groupMemoryBusy} style={primaryButtonStyle()}>{UI[lang].randomEvent}</button>
              <button onClick={() => setMemoryPanelOpen(true)} style={secondaryButtonStyle()}>{UI[lang].memoryPanel}</button>
              <button onClick={() => setScreenMode('groupSetup')} style={secondaryButtonStyle()}>{lang === 'zh' ? '关系' : 'Relations'}</button>
              <button onClick={backToStory} style={secondaryButtonStyle()}>{UI[lang].backStory}</button>
            </div>
          </div>

          <div ref={chatScrollRef} style={{ flex: 1, overflowY: 'auto', padding: '18px 16px', display: 'flex', flexDirection: 'column', gap: 12, minHeight: 0 }}>
            {groupChatMessages.map(msg => {
              const isPlayer = msg.speaker === 'player';
              const isSystem = msg.speaker === 'system';
              return (
                <div key={msg.id} style={{ display: 'flex', justifyContent: isPlayer ? 'flex-end' : 'flex-start', gap: 10 }}>
                  {!isPlayer && !isSystem && (
                    <img src={CHAR_IMAGES[msg.speaker]} alt={displayName(msg.speaker)} style={{ width: 36, height: 36, objectFit: 'cover', borderRadius: 10, border: `1px solid ${CHAR_COLORS[msg.speaker]}` }} />
                  )}
                  <div style={{ maxWidth: '78%' }}>
                    {!isPlayer && !isSystem && (
                      <div style={{ fontSize: 12, color: CHAR_COLORS[msg.speaker] || '#9ac7ff', marginBottom: 4 }}>
                        {displayName(msg.speaker)}
                      </div>
                    )}
                    <div style={{
                      background: isSystem
                        ? 'rgba(255,255,255,0.05)'
                        : isPlayer
                          ? 'linear-gradient(135deg, rgba(91,145,255,0.34), rgba(77,232,232,0.16))'
                          : 'linear-gradient(180deg, rgba(255,255,255,0.10), rgba(255,255,255,0.06))',
                      border: `1px solid ${isPlayer ? 'rgba(176,216,255,0.38)' : 'rgba(255,255,255,0.10)'}`,
                      color: isSystem ? '#91a8cd' : '#eef6ff',
                      padding: isSystem ? '8px 12px' : '11px 13px',
                      borderRadius: isPlayer ? '18px 18px 6px 18px' : '18px 18px 18px 6px',
                      lineHeight: 1.55,
                      fontSize: 14,
                      fontFamily: "'Share Tech Mono', monospace"
                    }}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })}

            {groupChatBusy && (
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', color: '#8fb5e8', fontSize: 12 }}>
                <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#4de8e8', animation: 'pulse 1s infinite' }} />
                {lang === 'zh' ? '群里有人正在输入…' : 'Someone is typing…'}
              </div>
            )}
          </div>

          <div style={{ padding: 12, borderTop: '1px solid rgba(124,178,255,0.22)', display: 'flex', gap: 8, flexShrink: 0, background: 'rgba(5,13,30,0.96)' }}>
            <input
              ref={chatInputRef}
              value={groupChatInput}
              onChange={e => setGroupChatInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendGroupChat()}
              placeholder={UI[lang].chatPlaceholder}
              maxLength={180}
              style={ffInputStyle({ flex: 1 })}
            />
            <button onClick={sendGroupChat} disabled={groupChatBusy || !groupChatInput.trim()} style={{ ...primaryButtonStyle(), opacity: groupChatBusy || !groupChatInput.trim() ? 0.5 : 1 }}>
              {UI[lang].send}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Background is CSS-only now, with no embedded title text.
  return (
    <main style={{ backgroundImage: 'radial-gradient(circle at top, rgba(88,143,255,0.18), transparent 36%), radial-gradient(circle at 80% 18%, rgba(77,232,232,0.12), transparent 22%), repeating-linear-gradient(90deg, rgba(132,190,255,0.045) 0 1px, transparent 1px 82px), repeating-linear-gradient(0deg, rgba(132,190,255,0.035) 0 1px, transparent 1px 82px), linear-gradient(180deg, #0b1e4a 0%, #050910 42%, #02050b 100%)', backgroundSize: 'cover, cover, 82px 82px, 82px 82px, cover', height: '100dvh', display: 'flex', flexDirection: 'column', fontFamily: "'Share Tech Mono', monospace", color: '#d4e2ff', overflow: 'hidden' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {stars.map(s => (
          <div key={s.id} style={{ position: 'absolute', left: s.left, top: s.top, width: s.width, height: s.height, borderRadius: '50%', background: 'rgba(200,210,255,0.6)', animation: `twinkle ${s.duration} infinite alternate`, animationDelay: s.delay }} />
        ))}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600&family=Share+Tech+Mono&display=swap');
        @keyframes twinkle { from{opacity:0.2} to{opacity:0.9} }
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
        @keyframes pulse { 0%,100%{box-shadow:0 0 8px #4de8e8,0 0 20px rgba(77,232,232,0.3)} 50%{box-shadow:0 0 16px #4de8e8,0 0 40px rgba(77,232,232,0.5)} }
        * { box-sizing: border-box; }
        html, body { margin: 0; padding: 0; overflow: hidden; background: #030610; }
        input, select, textarea, button { font: inherit; }
        ::selection { background: rgba(132,190,255,0.30); color: #ffffff; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: rgba(5,10,20,0.5); }
        ::-webkit-scrollbar-thumb { background: linear-gradient(180deg, #5e93ff, #84d4ff); border-radius: 999px; }
        button:hover { filter: brightness(1.08); transform: translateY(-1px); }
        button:active { transform: translateY(0); }
        input::placeholder { color: rgba(203,222,247,0.50); }
        @media (max-width: 720px) {
          button { letter-spacing: 0.6px; }
        }
      `}</style>

      {renderTopBar()}

      <div style={{ position: 'relative', zIndex: 1, flex: 1, minHeight: 0, overflow: 'hidden' }}>
        {screenMode === 'story' && renderStoryScreen()}
        {screenMode === 'groupSetup' && renderGroupSetupScreen()}
        {screenMode === 'groupChat' && renderGroupChatScreen()}
      </div>

      {renderStoryReviewPanel()}
      {renderMemoryManagerPanel()}

      {screenMode === 'story' && (
        <button
          onClick={openGroupSetup}
          style={{
            position: 'fixed',
            right: 18,
            bottom: 18,
            zIndex: 30,
            background: 'linear-gradient(135deg, rgba(77,232,232,0.26), rgba(91,145,255,0.42))',
            border: '1px solid rgba(192,242,255,0.84)',
            color: '#f0fbff',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: 14,
            padding: '14px 19px',
            cursor: 'pointer',
            letterSpacing: 1.1,
            borderRadius: 999,
            boxShadow: '0 16px 40px rgba(0,0,0,0.38), 0 0 24px rgba(77,232,232,0.26), inset 0 1px 0 rgba(255,255,255,0.10)'
          }}
        >
          💬 {UI[lang].groupChat}
        </button>
      )}
    </main>
  );
}
