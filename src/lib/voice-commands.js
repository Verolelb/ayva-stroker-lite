/**
 * Voice commands for the Output and Parameters panels.
 *
 * Every command is a set of phrases per language. Two matching passes are
 * used, so the user can improvise:
 *
 * 1. exact phrase match, with case, accents and punctuation removed;
 * 2. for Latin languages, a "key words" pass: every word of a phrase has to
 *    be heard, in any order and with filler words in between.
 */

export const LANGUAGES = [{
  code: 'fr-FR',
  label: 'Français',
}, {
  code: 'en-US',
  label: 'English',
}, {
  code: 'es-ES',
  label: 'Español',
}, {
  code: 'ja-JP',
  label: '日本語',
}, {
  code: 'zh-CN',
  label: '中文',
}];

/**
 * groups are used by the help modal to list the commands by topic.
 * label is the English action name shown in the first column.
 */
export const GROUPS = [{
  id: 'stroke',
  title: 'Stroke height',
}, {
  id: 'range',
  title: 'Stroke range',
}, {
  id: 'twist',
  title: 'Twist range',
}, {
  id: 'bpm',
  title: 'BPM (whole range)',
}];

export const COMMANDS = [{
  id: 'stroke-up',
  group: 'stroke',
  label: 'Higher',
  phrases: {
    'fr-FR': ['plus haut', 'monte plus haut', 'monte', 'remonte', 'un peu plus haut', 'monter'],
    'en-US': ['higher', 'go up', 'move up', 'up', 'raise', 'a bit higher'],
    'es-ES': ['más alto', 'arriba', 'sube un poco', 'sube', 'subir'],
    'ja-JP': ['もっと上', '上に', '上へ', '上げて', 'もっとうえ', 'うえに', 'あげて'],
    'zh-CN': ['高一点', '高一些', '再高一点', '往上', '抬高'],
  },
}, {
  id: 'stroke-down',
  group: 'stroke',
  label: 'Lower',
  phrases: {
    'fr-FR': ['plus bas', 'moins haut', 'descends', 'descend', 'baisse', 'un peu plus bas', 'descendre'],
    'en-US': ['lower', 'go down', 'move down', 'down', 'less high', 'a bit lower'],
    'es-ES': ['más bajo', 'abajo', 'baja un poco', 'baja', 'bajar'],
    'ja-JP': ['もっと下', '下に', '下へ', '下げて', 'もっとした', 'したに', 'さげて'],
    'zh-CN': ['低一点', '低一些', '再低一点', '往下', '降低'],
  },
}, {
  id: 'stroke-wider',
  group: 'range',
  label: 'Wider',
  phrases: {
    'fr-FR': ['plus large', 'élargis', 'plus grand', 'plus ample', 'augmente la course'],
    'en-US': ['wider', 'more range', 'increase range', 'longer stroke', 'wider range'],
    'es-ES': ['más ancho', 'más amplio', 'más grande', 'aumenta el recorrido'],
    'ja-JP': ['もっと広く', '広く', '広げて', 'もっとひろく', 'ひろげて'],
    'zh-CN': ['宽一点', '宽一些', '再宽一点', '大一点', '更宽'],
  },
}, {
  id: 'stroke-narrower',
  group: 'range',
  label: 'Narrower',
  phrases: {
    'fr-FR': ['moins large', 'plus serré', 'serre', 'plus étroit', 'moins grand', 'réduis la course'],
    'en-US': ['narrower', 'less range', 'decrease range', 'tighter', 'shorter stroke'],
    'es-ES': ['menos ancho', 'más estrecho', 'menos amplio', 'más ajustado'],
    'ja-JP': ['もっと狭く', '狭く', '狭めて', 'もっとせまく', 'せばめて'],
    'zh-CN': ['窄一点', '窄一些', '再窄一点', '小一点', '更窄'],
  },
}, {
  id: 'twist-more',
  group: 'twist',
  label: 'More twist',
  phrases: {
    'fr-FR': ['tourne plus', 'plus de twist', 'twist plus', 'augmente le twist', 'plus de rotation'],
    'en-US': ['twist more', 'more twist', 'turn more', 'increase twist'],
    'es-ES': ['gira más', 'más giro', 'más twist', 'aumenta el giro'],
    'ja-JP': ['もっとひねって', 'ひねって', 'ツイスト強く', 'ツイストをもっと', '回転を強く'],
    'zh-CN': ['转多一点', '多转一点', '扭转多一点', '扭多一点', '多扭一点'],
  },
}, {
  id: 'twist-less',
  group: 'twist',
  label: 'Less twist',
  phrases: {
    'fr-FR': ['tourne moins', 'moins de twist', 'twist moins', 'réduis le twist', 'moins de rotation'],
    'en-US': ['twist less', 'less twist', 'turn less', 'decrease twist'],
    'es-ES': ['gira menos', 'menos giro', 'menos twist', 'reduce el giro'],
    'ja-JP': ['ひねりを弱く', 'ツイスト弱く', 'ツイスト少なく', 'あまりひねらない', '回転を弱く'],
    'zh-CN': ['转少一点', '少转一点', '扭转少一点', '扭少一点', '少扭一点'],
  },
}, {
  id: 'bpm-faster',
  group: 'bpm',
  label: 'BPM faster',
  phrases: {
    'fr-FR': [
      'plus vite', 'accélère la vitesse', 'accélère', 'plus rapide', 'augmente la vitesse',
      'monte la vitesse', 'plus de vitesse', 'augmente le rythme', 'plus de bpm',
    ],
    'en-US': ['faster', 'speed up', 'quicker', 'increase speed', 'raise the speed', 'go faster', 'more speed', 'more bpm', 'increase bpm'],
    'es-ES': ['más rápido', 'acelera', 'aumenta la velocidad', 'sube la velocidad', 'más velocidad', 'más bpm', 'aumenta el ritmo'],
    'ja-JP': ['もっと速く', '速くして', 'スピードを上げて', '速く', 'スピードアップ', '加速', 'はやく'],
    'zh-CN': ['快一点', '快一些', '速度快一点', '再快一点', '加速', '更快', '提高速度'],
  },
}, {
  id: 'bpm-slower',
  group: 'bpm',
  label: 'BPM slower',
  phrases: {
    'fr-FR': [
      'moins vite', 'ralentis', 'plus lentement', 'plus lent', 'baisse la vitesse',
      'descends la vitesse', 'réduis la vitesse', 'diminue la vitesse', 'moins rapide',
      'moins de bpm', 'baisse le rythme',
    ],
    'en-US': ['slower', 'slow down', 'slower speed', 'decrease speed', 'lower the speed', 'go slower', 'less speed', 'less bpm', 'decrease bpm'],
    'es-ES': ['más lento', 'más despacio', 'desacelera', 'baja la velocidad', 'reduce la velocidad', 'menos velocidad', 'menos bpm', 'baja el ritmo'],
    'ja-JP': ['もっと遅く', '遅くして', 'スピードを下げて', '遅く', 'スローダウン', '減速', 'おそく'],
    'zh-CN': ['慢一点', '慢一些', '速度慢一点', '再慢一点', '减速', '更慢', '降低速度'],
  },
}];

const isCjk = (language) => language === 'ja-JP' || language === 'zh-CN';

/** Lowercase, strip accents, punctuation and (for CJK) every space. */
function normalize (text, language) {
  const lower = String(text ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (isCjk(language)) {
    return lower.replace(/[\s\p{P}\p{S}]/gu, '');
  }

  return lower.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

/** Per-language phrase index, longest phrase first so "plus haut" wins over "haut". */
const phraseIndexes = new Map();

/** Per-language key word index, most key words first. */
const keywordIndexes = new Map();

function phraseIndex (language) {
  if (!phraseIndexes.has(language)) {
    const entries = [];

    COMMANDS.forEach((command) => {
      (command.phrases[language] || []).forEach((phrase) => {
        entries.push({ phrase: normalize(phrase, language), command });
      });
    });

    entries.sort((a, b) => b.phrase.length - a.phrase.length);

    phraseIndexes.set(language, entries);
  }

  return phraseIndexes.get(language);
}

function keywordIndex (language) {
  if (!keywordIndexes.has(language)) {
    const entries = [];

    COMMANDS.forEach((command) => {
      (command.phrases[language] || []).forEach((phrase) => {
        const words = [...new Set(normalize(phrase, language).split(' ').filter(Boolean))];

        // A single word is already covered by the exact pass.
        if (words.length > 1) {
          entries.push({ words, command });
        }
      });
    });

    entries.sort((a, b) => b.words.length - a.words.length);

    keywordIndexes.set(language, entries);
  }

  return keywordIndexes.get(language);
}

/**
 * Find the command contained in a spoken sentence.
 *
 * An exact phrase is looked for first. When none is heard, the sentence is
 * accepted if it contains every key word of a phrase, in any order: filler
 * words and a different word order are therefore allowed.
 *
 * @param {string} text transcript returned by the speech recognizer.
 * @param {string} language BCP 47 code, one of LANGUAGES.
 * @returns the matching command, or null.
 */
export function parseCommand (text, language) {
  if (!text) {
    return null;
  }

  const normalized = normalize(text, language);

  if (isCjk(language)) {
    const match = phraseIndex(language).find((entry) => normalized.includes(entry.phrase));

    return match ? match.command : null;
  }

  const haystack = ` ${normalized} `;
  const exact = phraseIndex(language).find((entry) => haystack.includes(` ${entry.phrase} `));

  if (exact) {
    return exact.command;
  }

  const spokenWords = new Set(normalized.split(' ').filter(Boolean));
  const improvised = keywordIndex(language).find((entry) => entry.words.every((word) => spokenWords.has(word)));

  return improvised ? improvised.command : null;
}

/** Phrases shown in the help modal for one command in one language. */
export function helpPhrases (command, language, limit = 2) {
  return (command.phrases[language] || []).slice(0, limit).join(' / ');
}
