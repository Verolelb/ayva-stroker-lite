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
  id: 'transport',
  title: 'Playback',
}, {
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
  id: 'start',
  group: 'transport',
  label: 'Free play',
  phrases: {
    'fr-FR': ['lance le free play', 'démarre le free play', 'free play', 'lance', 'démarre', 'démarrage', 'joue', 'go', "c'est parti", 'envoie'],
    'en-US': ['start free play', 'free play', 'start', 'play', 'begin', 'go', 'run it', "let's go", 'resume'],
    'es-ES': ['empieza el free play', 'free play', 'empieza', 'comienza', 'inicia', 'arranca', 'dale', 'play', 'vamos'],
    'ja-JP': ['フリープレイ', 'スタート', 'スタートして', '始めて', '開始', '動いて', 'はじめて', '始め'],
    'zh-CN': ['开始', '启动', '开始吧', '开始自由发挥', '动起来', '跑起来'],
  },
}, {
  id: 'stop',
  group: 'transport',
  label: 'Stop',
  phrases: {
    'fr-FR': ['arrête tout', 'arrête le mouvement', 'arrête', 'arrêtes', 'arrêtez', 'stoppe', 'stop', 'halte', 'pause'],
    'en-US': ['stop it', 'stop', 'halt', 'pause', 'freeze'],
    'es-ES': ['para el movimiento', 'para todo', 'para ya', 'detente', 'detén', 'alto', 'parar', 'stop', 'pausa'],
    'ja-JP': ['ストップ', '停止', '止めて', 'とめて', 'やめて', '止まれ'],
    'zh-CN': ['停止', '停下', '停一下', '暂停', '别动'],
  },
}, {
  id: 'home',
  group: 'transport',
  label: 'Home device',
  phrases: {
    'fr-FR': [
      'rentre à la maison', 'reviens à la maison', 'retourne à la maison', 'rentre chez toi',
      'position initiale', 'position de départ', 'reviens à zéro', 'remets à zéro', 'home',
    ],
    'en-US': [
      'go home', 'come home', 'return home', 'home position', 'initial position',
      'zero position', 'reset position', 'home',
    ],
    'es-ES': [
      'vuelve a casa', 'vuelve al origen', 'vuelve a cero', 'posición inicial',
      'posición de inicio', 'home', 'origen',
    ],
    'ja-JP': ['ホームに戻って', 'ホームポジション', 'ゼロに戻って', '初期位置', '定位置', 'ホーム', '戻って'],
    'zh-CN': ['回到原位', '回原点', '初始位置', '归位', '复位', '回家', '原点'],
  },
}, {
  id: 'stroke-up',
  group: 'stroke',
  label: 'Higher',
  phrases: {
    'fr-FR': ['plus haut', 'monte plus haut', 'monte', 'remonte', 'un peu plus haut', 'monter', 'plus à droite', 'plus a droite', 'à droite', 'a droite', 'vers la droite', 'droite'],
    'en-US': ['higher', 'go up', 'move up', 'up', 'raise', 'a bit higher', 'higher up', 'go higher', 'raise it', 'move higher', 'more right', 'to the right', 'right'],
    'es-ES': ['más alto', 'arriba', 'sube un poco', 'sube', 'subir', 'más arriba', 'sube más', 'más a la derecha', 'mas a la derecha', 'a la derecha', 'derecha'],
    'ja-JP': ['もっと上', '上に', '上へ', '上げて', 'もっとうえ', 'うえに', 'あげて', 'もっと上げて', 'もっとあげて', '上げろ', '上がって', 'もっと右', '右に', '右へ', 'みぎ'],
    'zh-CN': ['高一点', '高一些', '再高一点', '往上', '抬高', '抬高一点', '往上一点', '向右', '往右', '右边一点', '右一点'],
  },
}, {
  id: 'stroke-down',
  group: 'stroke',
  label: 'Lower',
  phrases: {
    'fr-FR': ['plus bas', 'moins haut', 'descends', 'descend', 'baisse', 'un peu plus bas', 'descendre', 'plus à gauche', 'plus a gauche', 'à gauche', 'a gauche', 'vers la gauche', 'gauche'],
    'en-US': ['lower', 'go down', 'move down', 'down', 'less high', 'a bit lower', 'lower down', 'go lower', 'drop it', 'move lower', 'more left', 'to the left', 'left'],
    'es-ES': ['más bajo', 'abajo', 'baja un poco', 'baja', 'bajar', 'más abajo', 'baja más', 'más a la izquierda', 'mas a la izquierda', 'a la izquierda', 'izquierda'],
    'ja-JP': ['もっと下', '下に', '下へ', '下げて', 'もっとした', 'したに', 'さげて', 'もっと下げて', 'もっとさげて', '下げろ', '下がって', 'もっと左', '左に', '左へ', 'ひだり'],
    'zh-CN': ['低一点', '低一些', '再低一点', '往下', '降低', '降低一点', '往下一点', '向左', '往左', '左边一点', '左一点'],
  },
}, {
  id: 'stroke-wider',
  group: 'range',
  label: 'Wider',
  phrases: {
    'fr-FR': ['plus large', 'élargis', 'plus grand', 'plus ample', 'augmente la course', 'plus long', 'plus longue', 'plus longs', 'plus longues', 'allonge', 'allonger'],
    'en-US': ['wider', 'more range', 'increase range', 'longer stroke', 'longer', 'longer range', 'wider range', 'make it wider', 'wider stroke', 'open wider'],
    'es-ES': ['más ancho', 'más amplio', 'más grande', 'aumenta el recorrido', 'más ancha', 'hazlo más ancho', 'más largo', 'más larga', 'más largos', 'más largas'],
    'ja-JP': ['もっと広く', '広く', '広げて', 'もっとひろく', 'ひろげて', 'もっと広げて', 'もっとひろげて', '広げろ', '大きくして', 'もっと長く', '長く', 'ながく'],
    'zh-CN': ['宽一点', '宽一些', '再宽一点', '大一点', '更宽', '扩大一点', '加宽一点', '放大一点', '长一点', '更长', '长一些', '再长一点'],
  },
}, {
  id: 'stroke-narrower',
  group: 'range',
  label: 'Narrower',
  phrases: {
    'fr-FR': ['moins large', 'plus serré', 'serre', 'plus étroit', 'moins grand', 'réduis la course', 'plus court', 'plus courte', 'plus courts', 'plus courtes', 'raccourcis', 'raccourci'],
    'en-US': ['narrower', 'less range', 'decrease range', 'tighter', 'shorter stroke', 'shorter', 'shorter range', 'make it tighter', 'make it narrower', 'tighter stroke', 'narrower stroke'],
    'es-ES': ['menos ancho', 'más estrecho', 'menos amplio', 'más ajustado', 'más estrecha', 'hazlo más estrecho', 'más corto', 'más corta', 'más cortos', 'más cortas'],
    'ja-JP': ['もっと狭く', '狭く', '狭めて', 'もっとせまく', 'せばめて', 'もっと狭めて', 'もっとせばめて', '狭めろ', '小さくして', 'もっと短く', '短く', 'みじかく'],
    'zh-CN': ['窄一点', '窄一些', '再窄一点', '小一点', '更窄', '缩小一点', '收窄一点', '短一点', '更短', '短一些', '再短一点'],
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
    'zh-CN': ['快一点', '快一些', '速度快一点', '再快一点', '加速', '更快', '提高速度', '加快一点'],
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
    'zh-CN': ['慢一点', '慢一些', '速度慢一点', '再慢一点', '减速', '更慢', '降低速度', '放慢一点', '慢下来'],
  },
}];

/*
 * Extended commands (optional, off by default)
 *
 * Put the axis name first, then the move: "stroke wider", "surge tighter",
 * "roll higher", "auto stroke on", "auto stroke faster". They are only tried
 * when the option is on, and only when an axis name (or the auto stroke name)
 * is heard, so every existing command keeps working as before.
 */

export const EXTENDED_AXES = ['master', 'stroke', 'surge', 'sway', 'twist', 'roll', 'pitch'];

/** Words that name each axis of the Output panel, in each language. */
const AXIS_WORDS = {
  master: {
    'fr-FR': ['master', 'tous', 'toutes', 'global', 'ensemble'],
    'en-US': ['master', 'all', 'every', 'everything'],
    'es-ES': ['master', 'todos', 'todas', 'global'],
    'ja-JP': ['マスター', 'すべて', '全部'],
    'zh-CN': ['主控', '全部', '所有', 'master'],
  },
  stroke: {
    'fr-FR': ['course', 'stroke'],
    'en-US': ['stroke'],
    'es-ES': ['carrera', 'stroke'],
    'ja-JP': ['ストローク', '行程'],
    'zh-CN': ['行程', 'stroke'],
  },
  surge: {
    'fr-FR': ['avance', 'surge'],
    'en-US': ['surge', 'forward'],
    'es-ES': ['avance', 'surge'],
    'ja-JP': ['サージ', '前後'],
    'zh-CN': ['前后', 'surge'],
  },
  sway: {
    'fr-FR': ['latéral', 'sway'],
    'en-US': ['sway', 'side'],
    'es-ES': ['lateral', 'sway'],
    'ja-JP': ['スウェイ', '左右'],
    'zh-CN': ['左右', 'sway'],
  },
  twist: {
    'fr-FR': ['torsion', 'twist'],
    'en-US': ['twist'],
    'es-ES': ['giro', 'twist'],
    'ja-JP': ['ツイスト', 'ひねり'],
    'zh-CN': ['扭转', 'twist'],
  },
  roll: {
    'fr-FR': ['roulis', 'roll'],
    'en-US': ['roll'],
    'es-ES': ['balanceo', 'roll'],
    'ja-JP': ['ロール'],
    'zh-CN': ['翻滚', 'roll'],
  },
  pitch: {
    'fr-FR': ['tangage', 'pitch'],
    'en-US': ['pitch'],
    'es-ES': ['inclinación', 'pitch'],
    'ja-JP': ['ピッチ'],
    'zh-CN': ['俯仰', 'pitch'],
  },
};

/** Ways to say "auto <axis>" before the action word, per axis. */
const AUTO_WORDS = {
  stroke: {
    'fr-FR': ['course auto', 'auto course', 'autostroke', 'auto'],
    'en-US': ['auto stroke', 'autostroke', 'auto'],
    'es-ES': ['carrera automática', 'auto carrera', 'autostroke', 'auto'],
    'ja-JP': ['自動ストローク', 'オートストローク', '自動行程', '自動'],
    'zh-CN': ['自动行程', 'auto stroke', 'stroke auto', '自动'],
  },
  surge: {
    'fr-FR': ['avance auto', 'auto avance', 'autosurge'],
    'en-US': ['auto surge', 'autosurge'],
    'es-ES': ['avance automático', 'avance automatico', 'auto avance', 'autosurge'],
    'ja-JP': ['自動サージ', 'オートサージ', '自動前後'],
    'zh-CN': ['自动前后', 'auto surge', '前后自动'],
  },
  sway: {
    'fr-FR': ['latéral auto', 'laterale auto', 'auto latéral', 'auto lateral', 'autosway'],
    'en-US': ['auto sway', 'autosway'],
    'es-ES': ['lateral automático', 'lateral automatico', 'auto lateral', 'autosway'],
    'ja-JP': ['自動スウェイ', 'オートスウェイ', '自動左右'],
    'zh-CN': ['自动左右', 'auto sway', '左右自动'],
  },
};

// Check surge and sway before stroke: the generic "auto" word belongs to stroke.
const AUTO_AXIS_ORDER = ['surge', 'sway', 'stroke'];

/** Action word lists are built from the existing commands, plus these extras. */
const ACTION_COMMANDS = {
  up: 'stroke-up',
  down: 'stroke-down',
  wider: 'stroke-wider',
  narrower: 'stroke-narrower',
  faster: 'bpm-faster',
  slower: 'bpm-slower',
};

const EXTRA_ACTION_WORDS = {
  up: {
    'fr-FR': ['augmente un peu', 'un peu plus haut', 'plus à droite', 'plus a droite', 'à droite', 'a droite', 'vers la droite', 'droite'],
    'en-US': ['a little higher', 'more high', 'more right', 'to the right', 'right'],
    'es-ES': ['más a la derecha', 'mas a la derecha', 'a la derecha', 'derecha'],
    'ja-JP': ['もっと右', '右に', '右へ', 'みぎ'],
    'zh-CN': ['向右', '往右', '右边一点', '右一点'],
  },
  down: {
    'fr-FR': ['un peu plus bas', 'moins haut', 'plus à gauche', 'plus a gauche', 'à gauche', 'a gauche', 'vers la gauche', 'gauche'],
    'en-US': ['a little lower', 'less high', 'more left', 'to the left', 'left'],
    'es-ES': ['más a la izquierda', 'mas a la izquierda', 'a la izquierda', 'izquierda'],
    'ja-JP': ['もっと左', '左に', '左へ', 'ひだり'],
    'zh-CN': ['向左', '往左', '左边一点', '左一点'],
  },
  wider: {
    'fr-FR': ['plus large', 'plus grand', 'plus grande', 'plus ample', 'moins serré', 'moins serre', 'moins étroit', 'moins etroit'],
    'en-US': ['larger', 'large', 'bigger', 'looser', 'less tight'],
    'es-ES': ['más grande', 'mas grande', 'más amplio', 'mas amplio', 'menos apretado', 'más suelto', 'mas suelto', 'menos ajustado'],
    'ja-JP': ['もっと大きく', '大きく'],
    'zh-CN': ['大一点', '更大', '更宽', '大一些'],
  },
  narrower: {
    'fr-FR': ['plus serré', 'plus serre', 'plus étroit', 'plus etroit', 'moins étroit', 'moins etroit', 'plus petit', 'plus petite', 'moins grand', 'moins grande', 'réduis', 'reduis'],
    'en-US': ['smaller', 'short', 'shorter', 'tight', 'tighter', 'more tight'],
    'es-ES': ['más pequeño', 'mas pequeno', 'pequeño', 'pequeno', 'menos grande', 'más ajustado', 'mas ajustado', 'ajustado', 'más apretado', 'mas apretado'],
    'ja-JP': ['もっと小さく', '小さく', '狭く'],
    'zh-CN': ['小一点', '更小', '更窄', '小一些'],
  },
};

/** Shape slider words for auto stroke: pointed (0) to rounded (100). */
const AUTO_SHAPE_WORDS = {
  rounder: {
    'fr-FR': ['plus arrondi', 'plus arrondie', 'plus rond', 'plus ronde', 'arrondis', 'plus doux', 'plus douce'],
    'en-US': ['rounder', 'more rounded', 'more round', 'smoother', 'smooth'],
    'es-ES': ['más redondo', 'más redonda', 'más suave', 'redondea', 'redondear'],
    'ja-JP': ['もっと丸く', '丸く', 'なめらか', '丸めて'],
    'zh-CN': ['圆一点', '更圆', '更圆滑', '圆润一点'],
  },
  pointier: {
    'fr-FR': ['plus pointu', 'plus pointue', 'plus anguleux', 'plus aigu', 'pointe', 'affute'],
    'en-US': ['pointier', 'more pointed', 'sharper', 'sharp', 'more sharp', 'pointed'],
    'es-ES': ['más puntiagudo', 'más puntiaguda', 'más agudo', 'más afilado', 'puntiagudo'],
    'ja-JP': ['もっと尖って', '尖って', 'とがって', 'とがらせて'],
    'zh-CN': ['尖一点', '更尖', '更尖锐', '尖锐一点'],
  },
};

/** On / off words for auto stroke. */
const AUTO_ON_OFF = {
  on: {
    'fr-FR': ['active', 'activer', 'activé', 'allume', 'allumer', 'démarre', 'demarre', 'marche', 'oui', 'on'],
    'en-US': ['on', 'start', 'enable', 'turn on', 'activate', 'yes'],
    'es-ES': ['activar', 'activa', 'encender', 'enciende', 'encendido', 'on', 'sí', 'si'],
    'ja-JP': ['オン', 'つけて', '入れて', 'スタート', '開始'],
    'zh-CN': ['开', '开启', '打开', '启动'],
  },
  off: {
    'fr-FR': ['off', 'désactive', 'desactive', 'désactivé', 'desactive', 'coupe', 'couper', 'arrête', 'arrete', 'éteins', 'eteins', 'non'],
    'en-US': ['off', 'stop', 'disable', 'turn off', 'deactivate', 'no'],
    'es-ES': ['off', 'desactivar', 'desactiva', 'apagar', 'apaga', 'quitar', 'no'],
    'ja-JP': ['オフ', '消して', '止めて', 'とめて'],
    'zh-CN': ['关', '关闭', '关掉', '停'],
  },
};

const isCjk = (language) => language === 'ja-JP' || language === 'zh-CN';

/**
 * Words accepted on their own, as the whole sentence. The recognizer often
 * returns a single word for a short command ("maison", "haut", "para"), so
 * saying just that word has to be enough.
 */
const KEYWORDS = {
  start: {
    'fr-FR': ['lance', 'demarre', 'freeplay', 'go', 'joue', 'play', 'start'],
    'en-US': ['start', 'play', 'go', 'begin', 'freeplay'],
    'es-ES': ['empieza', 'comienza', 'inicia', 'arranca', 'dale', 'play', 'vamos'],
    'ja-JP': ['スタート', '始めて', '開始', 'フリープレイ'],
    'zh-CN': ['开始', '启动', '开'],
  },
  stop: {
    'fr-FR': ['arrete', 'stoppe', 'stop', 'halte', 'pause'],
    'en-US': ['stop', 'halt', 'pause', 'freeze'],
    'es-ES': ['para', 'detente', 'deten', 'alto', 'parar', 'stop', 'pausa'],
    'ja-JP': ['ストップ', '止めて', '停止', 'やめて'],
    'zh-CN': ['停', '停止', '停下', '暂停'],
  },
  home: {
    'fr-FR': ['maison', 'home', 'zero'],
    'en-US': ['home', 'reset'],
    'es-ES': ['casa', 'home', 'origen', 'cero'],
    'ja-JP': ['ホーム', '定位置', '初期位置'],
    'zh-CN': ['回家', '原点', '复位', '归位'],
  },
  'stroke-up': {
    'fr-FR': ['haut'],
    'en-US': ['up', 'high', 'higher'],
    'es-ES': ['arriba'],
    'ja-JP': ['上'],
    'zh-CN': ['高'],
  },
  'stroke-down': {
    'fr-FR': ['bas'],
    'en-US': ['down', 'low', 'lower'],
    'es-ES': ['abajo'],
    'ja-JP': ['下'],
    'zh-CN': ['低'],
  },
  'stroke-wider': {
    'fr-FR': ['large', 'elargis'],
    'en-US': ['wide', 'wider', 'range'],
    'es-ES': ['ancho', 'amplio'],
    'ja-JP': ['広く'],
    'zh-CN': ['宽'],
  },
  'stroke-narrower': {
    'fr-FR': ['serre', 'etroit'],
    'en-US': ['narrow', 'narrower', 'tight', 'tighter'],
    'es-ES': ['estrecho', 'ajustado'],
    'ja-JP': ['狭く'],
    'zh-CN': ['窄'],
  },
  'bpm-faster': {
    'fr-FR': ['vite', 'accelere', 'rapide'],
    'en-US': ['faster', 'fast', 'quicker', 'speed'],
    'es-ES': ['rapido', 'acelera', 'velocidad'],
    'ja-JP': ['速く', '加速'],
    'zh-CN': ['快', '加速'],
  },
  'bpm-slower': {
    'fr-FR': ['lent', 'lente', 'lentement', 'ralentis'],
    'en-US': ['slower', 'slow'],
    'es-ES': ['lento', 'despacio', 'desacelera'],
    'ja-JP': ['遅く', '減速'],
    'zh-CN': ['慢', '减速'],
  },
};

/**
 * Words the recognizers regularly hear instead of the real one, e.g.
 * "tourne-moi" for "tourne moins", "larq" for "large" or "hire" for "higher".
 * They are replaced in the spoken text only, before any matching.
 */
const ALIASES = {
  'fr-FR': {
    moi: 'moins',
    moin: 'moins',
    moing: 'moins',
    mains: 'moins',
    larq: 'large',
    larg: 'large',
    largue: 'large',
    larges: 'large',
    lard: 'large',
    lards: 'large',
    larde: 'large',
    mason: 'maison',
    maisons: 'maison',
    arret: 'arrete',
    arrette: 'arrete',
    arretes: 'arrete',
    arretez: 'arrete',
    vitte: 'vite',
    serrez: 'serre',
    // "plus haut" / "moins haut" often come back as "plus eau" or "plus au".
    eau: 'haut',
    oh: 'haut',
    ho: 'haut',
    au: 'haut',
    // Axis names heard with the French or the English model.
    cours: 'course',
    courses: 'course',
    strok: 'stroke',
    strock: 'stroke',
    stroque: 'stroke',
    surdge: 'surge',
    serge: 'surge',
    sarge: 'surge',
    tortion: 'torsion',
    torssion: 'torsion',
    rouli: 'roulis',
    roulie: 'roulis',
    tankage: 'tangage',
    tangaje: 'tangage',
    // "tangage" heard as "t'engages" / "t engages" / "tengages".
    engage: 'tangage',
    engages: 'tangage',
    engagent: 'tangage',
    tengage: 'tangage',
    tengages: 'tangage',
    tengagent: 'tangage',
    latrale: 'lateral',
    touiste: 'twist',
    touist: 'twist',
    role: 'roll',
    rolls: 'roll',
    piche: 'pitch',
    pitche: 'pitch',
    pitsh: 'pitch',
    autostrok: 'autostroke',
    ostroke: 'autostroke',
    maitre: 'master',
    // "plus" / "moins" and short words with a silent or swallowed ending.
    plu: 'plus',
    moinss: 'moins',
    moinsse: 'moins',
    hauts: 'haut',
    basse: 'bas',
    bah: 'bas',
    bat: 'bas',
    seret: 'serre',
    serai: 'serre',
    serez: 'serre',
    serrer: 'serre',
    serres: 'serre',
    serree: 'serre',
    serrees: 'serre',
    etroite: 'etroit',
    etroites: 'etroit',
    vites: 'vite',
    lentes: 'lent',
    montes: 'monte',
    cour: 'course',
    avances: 'avance',
    laterale: 'lateral',
    latteral: 'lateral',
    tanguage: 'tangage',
    // English "play" said with the French model.
    plaie: 'play',
    plait: 'play',
    plai: 'play',
    ple: 'play',
    playe: 'play',
  },
  'en-US': {
    hire: 'higher',
    hyer: 'higher',
    widder: 'wider',
    widr: 'wider',
    norrow: 'narrow',
    naro: 'narrow',
    tider: 'tighter',
    tigher: 'tighter',
    tightr: 'tighter',
    tidder: 'tighter',
    stopp: 'stop',
    startt: 'start',
    strart: 'start',
    hoem: 'home',
    sloer: 'slower',
    slowr: 'slower',
    slowe: 'slower',
    // Axis names and near misses.
    strok: 'stroke',
    stroak: 'stroke',
    strook: 'stroke',
    strock: 'stroke',
    surdge: 'surge',
    serge: 'surge',
    swade: 'sway',
    swei: 'sway',
    twisp: 'twist',
    twis: 'twist',
    touist: 'twist',
    rowl: 'roll',
    rol: 'roll',
    role: 'roll',
    pich: 'pitch',
    pitsh: 'pitch',
    autostrok: 'autostroke',
    ostroke: 'autostroke',
    // More swallowed endings and fast-speech variants.
    widda: 'wider',
    wyder: 'wider',
    widerr: 'wider',
    narower: 'narrower',
    norrower: 'narrower',
    narrowa: 'narrower',
    titer: 'tighter',
    tighder: 'tighter',
    slowa: 'slower',
    surg: 'surge',
    sweigh: 'sway',
    swae: 'sway',
    autostroke: 'autostroke',
  },
  'es-ES': {
    maz: 'mas',
    altos: 'alto',
    bajos: 'bajo',
    habajo: 'abajo',
    estecho: 'estrecho',
    carrera: 'carrera',
    carreras: 'carrera',
    avances: 'avance',
    balanceio: 'balanceo',
    automatico: 'automatica',
    mass: 'mas',
    masse: 'mas',
    ariba: 'arriba',
    arriva: 'arriba',
    abaho: 'abajo',
    detenga: 'detente',
    deten: 'detente',
    pare: 'detente',
    orijen: 'origen',
    careras: 'carrera',
    carera: 'carrera',
    abance: 'avance',
    latral: 'lateral',
    latera: 'lateral',
    girio: 'giro',
    valanceo: 'balanceo',
    inclinaion: 'inclinacion',
    inclinasion: 'inclinacion',
    automatic: 'automatica',
    autostrok: 'autostroke',
    ostroke: 'autostroke',
  },
  'ja-JP': {
    とめて: '止めて',
    とまれ: '止まれ',
    すたーと: 'スタート',
    すとっぷ: 'ストップ',
    ほーむ: 'ホーム',
    あげろ: 'あげて',
    さげろ: 'さげて',
    ひろげろ: 'ひろげて',
    せばめろ: 'せばめて',
    もっとあげて: 'もっと上',
    もっとさげて: 'もっと下',
    もっとひろげて: 'もっと広く',
    もっとせばめて: 'もっと狭く',
    おーと: '自動',
  },
  'zh-CN': {
    挺: '停',
    庭: '停',
    開始: '开始',
    啟動: '启动',
    歸位: '归位',
    復位: '复位',
    回原點: '回原点',
    暫停: '暂停',
    關閉: '关闭',
    開啟: '开启',
    打開: '打开',
    擴大: '扩大',
    加寬: '加宽',
    縮小: '缩小',
    一點: '一点',
    高一點: '高一点',
    低一點: '低一点',
    寬一點: '宽一点',
    窄一點: '窄一点',
    快一點: '快一点',
    慢一點: '慢一点',
    更寬: '更宽',
    轉多一點: '转多一点',
    轉少一點: '转少一点',
    多扭一點: '多扭一点',
    自動: '自动',
  },
};

/** Katakana to hiragana, so "スタート" and "すたーと" compare equal. */
function foldKana (text) {
  return String(text).replace(/[\u30a1-\u30f6]/g, (character) => String.fromCharCode(character.charCodeAt(0) - 0x60));
}

/** Lowercase, strip accents, punctuation and (for CJK) every space. */
function normalize (text, language) {
  const lower = foldKana(String(text ?? ''))
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (isCjk(language)) {
    return lower.replace(/[\s\p{P}\p{S}]/gu, '');
  }

  return lower.replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

const aliasIndexes = new Map();

function aliasIndex (language) {
  if (!aliasIndexes.has(language)) {
    const entries = Object.entries(ALIASES[language] || {})
      .map(([from, to]) => [normalize(from, language), normalize(to, language)])
      .filter(([from, to]) => from && to && from !== to)
      .sort((a, b) => b[0].length - a[0].length);

    aliasIndexes.set(language, entries);
  }

  return aliasIndexes.get(language);
}

function applyAliases (text, language) {
  const entries = aliasIndex(language);

  if (!entries.length) {
    return text;
  }

  if (isCjk(language)) {
    return entries.reduce((result, [from, to]) => result.split(from).join(to), text);
  }

  const replacements = new Map(entries);

  return text.split(' ').map((word) => replacements.get(word) || word).join(' ');
}

/** Per-language phrase index, longest phrase first so "plus haut" wins over "haut". */
const phraseIndexes = new Map();

/** Per-language key word index, most key words first. */
const keywordIndexes = new Map();

/** Per-language index of every phrase split into words, for the fuzzy pass. */
const fuzzyIndexes = new Map();

/** Per-language index of the single-word commands. */
const keywordWordIndexes = new Map();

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

function fuzzyIndex (language) {
  if (!fuzzyIndexes.has(language)) {
    const entries = [];

    COMMANDS.forEach((command) => {
      (command.phrases[language] || []).forEach((phrase) => {
        const words = normalize(phrase, language).split(' ').filter(Boolean);

        if (words.length) {
          entries.push({ words, command });
        }
      });
    });

    entries.sort((a, b) => b.words.length - a.words.length);

    fuzzyIndexes.set(language, entries);
  }

  return fuzzyIndexes.get(language);
}

function keywordWordIndex (language) {
  if (!keywordWordIndexes.has(language)) {
    const entries = [];

    COMMANDS.forEach((command) => {
      ((KEYWORDS[command.id] || {})[language] || []).forEach((word) => {
        const normalized = normalize(word, language);

        if (normalized) {
          entries.push({ word: normalized, command });
        }
      });
    });

    entries.sort((a, b) => b.word.length - a.word.length);

    keywordWordIndexes.set(language, entries);
  }

  return keywordWordIndexes.get(language);
}

/** Number of single-character insertions, deletions and swaps between two words. */
function editDistance (a, b) {
  let previous = Array.from({ length: b.length + 1 }, (unused, index) => index);

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];

    for (let j = 1; j <= b.length; j += 1) {
      const substitution = previous[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1);

      current[j] = Math.min(previous[j] + 1, current[j - 1] + 1, substitution);
    }

    previous = current;
  }

  return previous[b.length];
}

function similarity (a, b) {
  if (a === b) {
    return 1;
  }

  const longest = Math.max(a.length, b.length);

  return longest ? 1 - (editDistance(a, b) / longest) : 0;
}

/**
 * How close two words are. The last one or two letters are compared on their
 * own as well, because the recognizer often truncates or garbles the end of a
 * word ("larq" and "Moins larg." both stand for "large").
 */
function wordSimilarity (a, b) {
  let best = similarity(a, b);

  for (let cut = 1; cut <= 2; cut += 1) {
    if (a.length - cut < 3 || b.length - cut < 3) {
      break;
    }

    best = Math.max(best, similarity(a.slice(0, -cut), b.slice(0, -cut)));
  }

  return best;
}

/**
 * Two words are close enough when they start with the same letter and are at
 * least 75 % alike. Words shorter than four letters must match exactly, so
 * "plus" can never pass for "moins".
 */
function wordsMatch (a, b) {
  if (a === b) {
    return true;
  }

  if (a.length < 4 || b.length < 4 || a[0] !== b[0]) {
    return false;
  }

  return wordSimilarity(a, b) >= 0.75;
}

/**
 * Share of the phrase's words that were heard, as an average similarity.
 * Returns 0 as soon as one word is missing, so a phrase only ever matches as a
 * whole.
 */
function phraseScore (spokenWords, phraseWords) {
  const used = new Set();
  let total = 0;

  for (const word of phraseWords) {
    let bestScore = 0;
    let bestIndex = -1;

    spokenWords.forEach((candidate, index) => {
      if (used.has(index) || !wordsMatch(candidate, word)) {
        return;
      }

      const score = candidate === word ? 1 : wordSimilarity(candidate, word);

      if (score > bestScore) {
        bestScore = score;
        bestIndex = index;
      }
    });

    if (bestIndex === -1) {
      return 0;
    }

    used.add(bestIndex);
    total += bestScore;
  }

  return total / phraseWords.length;
}

/**
 * Best phrase match among near misses. The winner has to be convincing on its
 * own and clearly ahead of the next command, otherwise nothing is returned.
 */
function fuzzyCommand (spokenWords, language, threshold) {
  const scored = [];

  fuzzyIndex(language).forEach((entry) => {
    const score = phraseScore(spokenWords, entry.words);

    if (score > 0) {
      scored.push({ score, command: entry.command });
    }
  });

  if (!scored.length) {
    return null;
  }

  scored.sort((a, b) => b.score - a.score);

  const best = scored[0];
  const runnerUp = scored.find((candidate) => candidate.command !== best.command);

  if (best.score < threshold) {
    return null;
  }

  if (runnerUp && best.score - runnerUp.score < 0.06) {
    return null;
  }

  return best.command;
}

/** CJK has no spaces: compare the sentences character by character instead. */
function fuzzyCjkCommand (normalized, language) {
  const scored = phraseIndex(language)
    .map((entry) => ({ score: similarity(normalized, entry.phrase), command: entry.command }))
    .filter((candidate) => candidate.score >= 0.75);

  if (!scored.length) {
    return null;
  }

  scored.sort((a, b) => b.score - a.score);

  const best = scored[0];
  const runnerUp = scored.find((candidate) => candidate.command !== best.command);

  if (runnerUp && best.score - runnerUp.score < 0.06) {
    return null;
  }

  return best.command;
}

/** Per-language index of the extended command words, longest phrase first. */
const extendedIndexes = new Map();

function extendedIndex (language) {
  if (!extendedIndexes.has(language)) {
    const prepare = (list) => [...new Set((list || []).map((phrase) => normalize(phrase, language)).filter(Boolean))]
      .sort((a, b) => b.length - a.length);

    const actions = {};

    Object.entries(ACTION_COMMANDS).forEach(([action, id]) => {
      const base = (COMMANDS.find((command) => command.id === id)?.phrases[language]) || [];
      const extra = EXTRA_ACTION_WORDS[action]?.[language] || [];

      actions[action] = prepare([...base, ...extra]);
    });

    const axes = {};

    EXTENDED_AXES.forEach((axis) => {
      axes[axis] = prepare(AXIS_WORDS[axis][language]);
    });

    const autos = {};

    AUTO_AXIS_ORDER.forEach((axis) => {
      autos[axis] = prepare(AUTO_WORDS[axis][language]);
    });

    extendedIndexes.set(language, {
      axes,
      actions,
      auto: autos,
      autoActions: {
        on: prepare(AUTO_ON_OFF.on[language]),
        off: prepare(AUTO_ON_OFF.off[language]),
        faster: actions.faster,
        slower: actions.slower,
        larger: actions.wider,
        smaller: actions.narrower,
        up: actions.up,
        down: actions.down,
        rounder: prepare(AUTO_SHAPE_WORDS.rounder[language]),
        pointier: prepare(AUTO_SHAPE_WORDS.pointier[language]),
      },
    });
  }

  return extendedIndexes.get(language);
}

/** Find the longest phrase present in the text and return the rest of the sentence. */
function takePhrase (text, phrases, language) {
  if (!text || !phrases || !phrases.length) {
    return null;
  }

  if (isCjk(language)) {
    const found = phrases.find((phrase) => text.includes(phrase));

    return found ? { phrase: found, rest: text.split(found).join(' ') } : null;
  }

  const padded = ` ${text} `;
  const found = phrases.find((phrase) => padded.includes(` ${phrase} `));

  if (!found) {
    return null;
  }

  return {
    phrase: found,
    rest: padded.replace(` ${found} `, ' ').replace(/\s+/g, ' ').trim(),
  };
}

/** First action whose phrase is heard in the rest of the sentence. */
function takeAction (text, actions, language, order) {
  for (const action of order) {
    const found = takePhrase(text, actions[action], language);

    if (found) {
      return action;
    }
  }

  return null;
}

/**
 * Match every word of a phrase against the spoken words, in any order and with
 * near misses accepted. Returns the score and the used word indexes, or null.
 */
function matchWords (words, phraseWords) {
  const used = new Set();
  let total = 0;

  for (const word of phraseWords) {
    let best = 0;
    let bestIndex = -1;

    words.forEach((candidate, index) => {
      if (used.has(index) || !wordsMatch(candidate, word)) {
        return;
      }

      const score = candidate === word ? 1 : wordSimilarity(candidate, word);

      if (score > best) {
        best = score;
        bestIndex = index;
      }
    });

    if (bestIndex === -1) {
      return null;
    }

    used.add(bestIndex);
    total += best;
  }

  return { score: total / phraseWords.length, used };
}

/** Closest axis or auto phrase heard when the exact spelling did not match (Latin). */
function takeFuzzyPrefix (text, phrases, language) {
  if (isCjk(language)) {
    return null;
  }

  const words = text.split(' ').filter(Boolean);
  const scored = [];

  phrases.forEach((phrase) => {
    const phraseWords = phrase.split(' ').filter(Boolean);

    if (!phraseWords.length || phraseWords.length > words.length) {
      return;
    }

    const found = matchWords(words, phraseWords);

    if (found) {
      scored.push({ score: found.score, phrase, used: found.used });
    }
  });

  scored.sort((a, b) => b.score - a.score);

  if (!scored.length || scored[0].score < 0.78) {
    return null;
  }

  const best = scored[0];
  const runnerUp = scored.find((candidate) => candidate.phrase !== best.phrase);

  if (runnerUp && best.score - runnerUp.score < 0.06) {
    return null;
  }

  return {
    phrase: best.phrase,
    rest: words.filter((unused, index) => !best.used.has(index)).join(' '),
  };
}

/** Action found by near misses when no exact phrase matched (Latin). */
function takeFuzzyAction (text, actions, language, order) {
  if (isCjk(language)) {
    return null;
  }

  const words = text.split(' ').filter(Boolean);

  if (!words.length) {
    return null;
  }

  const scored = [];

  order.forEach((action) => {
    let best = 0;

    (actions[action] || []).forEach((phrase) => {
      const phraseWords = phrase.split(' ').filter(Boolean);

      if (!phraseWords.length || phraseWords.length > words.length) {
        return;
      }

      const found = matchWords(words, phraseWords);

      if (found) {
        best = Math.max(best, found.score);
      }
    });

    if (best > 0) {
      scored.push({ action, score: best });
    }
  });

  scored.sort((a, b) => b.score - a.score);

  if (!scored.length || scored[0].score < 0.8) {
    return null;
  }

  const runnerUp = scored[1];

  if (runnerUp && scored[0].score - runnerUp.score < 0.08) {
    return null;
  }

  return scored[0].action;
}

const ACTION_ORDER = ['faster', 'slower', 'up', 'down', 'wider', 'narrower'];
const AUTO_ACTION_ORDER = ['on', 'off', 'faster', 'slower', 'larger', 'smaller', 'up', 'down', 'rounder', 'pointier'];

/** Axis or auto phrase heard at the start of the sentence, exact first. */
function takePrefix (normalized, phrases, language) {
  return takePhrase(normalized, phrases, language)
    || takeFuzzyPrefix(normalized, phrases, language);
}

/** A single transcript never fires more steps than this, whatever was heard. */
const MAX_REPEATS = 5;

/** How many times a run of words appears in a sentence, without overlapping. */
function countWordRun (words, run) {
  let count = 0;

  for (let index = 0; index + run.length <= words.length;) {
    if (run.every((word, offset) => words[index + offset] === word)) {
      count += 1;
      index += run.length;
    } else {
      index += 1;
    }
  }

  return count;
}

/**
 * How many times one of the action phrases was said in the sentence, so
 * "stroke wider wider" moves twice like "higher higher" does. One at least.
 */
function actionRepeats (normalized, phrases, language) {
  let best = 1;

  (phrases || []).forEach((phrase) => {
    if (!phrase) {
      return;
    }

    if (isCjk(language)) {
      best = Math.max(best, normalized.split(phrase).length - 1);
    } else {
      best = Math.max(best, countWordRun(normalized.split(' ').filter(Boolean), phrase.split(' ').filter(Boolean)));
    }
  });

  return Math.min(Math.max(best, 1), MAX_REPEATS);
}

/**
 * Extended command: axis name first, then the move (or auto stroke + action).
 * Returns null when no axis name is heard, so the usual matcher runs next.
 * The returned command carries how many times the move was said.
 */
function extendedCommand (text, language) {
  const normalized = applyAliases(normalize(text, language), language);

  if (!normalized) {
    return null;
  }

  const index = extendedIndex(language);

  for (const axis of AUTO_AXIS_ORDER) {
    const auto = takePrefix(normalized, index.auto[axis], language);

    if (!auto) {
      continue;
    }

    const action = takeAction(auto.rest, index.autoActions, language, AUTO_ACTION_ORDER)
      || takeFuzzyAction(auto.rest, index.autoActions, language, AUTO_ACTION_ORDER);

    if (action) {
      return {
        id: axis === 'stroke' ? `auto-${action}` : `auto-${axis}-${action}`,
        group: 'extended',
        label: `Auto ${axis} ${action}`,
        extended: {
          scope: 'auto', axis, action, prefix: auto.phrase,
        },
        count: actionRepeats(normalized, index.autoActions[action], language),
      };
    }
  }

  for (const axis of EXTENDED_AXES) {
    const taken = takePrefix(normalized, index.axes[axis], language);
    const action = taken
      ? takeAction(taken.rest, index.actions, language, ACTION_ORDER)
        || takeFuzzyAction(taken.rest, index.actions, language, ACTION_ORDER)
      : null;

    if (action) {
      return {
        id: `${axis}-${action}`,
        group: 'extended',
        label: `${axis} ${action}`,
        extended: {
          scope: axis, axis, action, prefix: taken.phrase,
        },
        count: actionRepeats(normalized, index.actions[action], language),
      };
    }
  }

  return null;
}

/** Example sentences for the extended commands table of the help window. */
export function extendedExamples (language) {
  const first = (list) => (list || [])[0] || '';
  const join = (left, right) => (isCjk(language) ? `${left}${right}` : `${left} ${right}`);
  const action = (name) => first(COMMANDS.find((command) => command.id === ACTION_COMMANDS[name])?.phrases[language]);
  const axis = first(AXIS_WORDS.stroke[language]);
  const master = first(AXIS_WORDS.master[language]);
  const auto = first(AUTO_WORDS.stroke[language]);
  const surge = first(AUTO_WORDS.surge[language]);
  const sway = first(AUTO_WORDS.sway[language]);

  return {
    axes: EXTENDED_AXES.map((name) => first(AXIS_WORDS[name][language])).join(', '),
    up: join(axis, action('up')),
    down: join(axis, action('down')),
    wider: join(axis, action('wider')),
    narrower: join(axis, action('narrower')),
    masterWider: join(master, action('wider')),
    autoOn: join(auto, first(AUTO_ON_OFF.on[language])),
    autoOff: join(auto, first(AUTO_ON_OFF.off[language])),
    autoFaster: join(auto, action('faster')),
    autoSlower: join(auto, action('slower')),
    autoLarger: join(auto, first(EXTRA_ACTION_WORDS.wider[language])),
    autoSmaller: join(auto, first(EXTRA_ACTION_WORDS.narrower[language])),
    autoUp: join(auto, action('up')),
    autoDown: join(auto, action('down')),
    autoRounder: join(auto, first(AUTO_SHAPE_WORDS.rounder[language])),
    autoPointier: join(auto, first(AUTO_SHAPE_WORDS.pointier[language])),
    autoSurgeOn: join(surge, first(AUTO_ON_OFF.on[language])),
    autoSurgeFaster: join(surge, action('faster')),
    autoSwayOn: join(sway, first(AUTO_ON_OFF.on[language])),
    autoSwayFaster: join(sway, action('faster')),
  };
}

function improvisedCommand (words, language) {
  const entry = keywordIndex(language).find((candidate) => candidate.words.every((word) => words.includes(word)));

  return entry ? entry.command : null;
}

function keywordCommand (words, language) {
  if (words.length !== 1) {
    return null;
  }

  const entry = keywordWordIndex(language).find((candidate) => candidate.word === words[0]);

  return entry ? entry.command : null;
}

function fuzzyKeywordCommand (words, language) {
  if (words.length !== 1) {
    return null;
  }

  const entry = keywordWordIndex(language).find((candidate) => wordsMatch(words[0], candidate.word));

  return entry ? entry.command : null;
}

/**
 * A sentence is a command only if it is allowed in the current mode. In
 * extended mode a move needs its axis first, so the global move phrases
 * (stroke, twist, BPM) are only accepted with the option off. Playback
 * commands always work.
 */
function allowedCommand (command, strict) {
  if (!command) {
    return null;
  }

  if (strict && command.group !== 'transport') {
    return null;
  }

  return command;
}

/**
 * Find the command contained in a spoken sentence.
 *
 * In order: an exact phrase, a sentence that holds every key word of a phrase,
 * a single-word command, then a forgiving pass that accepts what the recognizer
 * misheard ("moins larq", "tourne-moi", "mason"). That last pass needs a clear
 * winner, so a vague sentence is still reported as no command.
 *
 * @param {string} text transcript returned by the speech recognizer.
 * @param {string} language BCP 47 code, one of LANGUAGES.
 * @param {object} [options] { extended: true } turns on the axis-prefixed commands.
 * @returns the matching command, or null.
 */
export function parseCommand (text, language, options = {}) {
  if (!text) {
    return null;
  }

  const normalized = applyAliases(normalize(text, language), language);

  if (!normalized) {
    return null;
  }

  const strict = Boolean(options.extended);
  const extended = extendedCommand(text, language);

  // Auto block on/off commands always work, with or without the extended
  // option ("auto stroke on", "auto surge off", "auto sway on").
  if (extended && (strict
    || (extended.extended && extended.extended.scope === 'auto'
      && (extended.extended.action === 'on' || extended.extended.action === 'off')))) {
    return extended;
  }

  if (isCjk(language)) {
    const exact = phraseIndex(language).find((entry) => normalized.includes(entry.phrase));

    if (exact) {
      return allowedCommand(exact.command, strict);
    }

    const keyword = keywordWordIndex(language).find((entry) => entry.word === normalized);

    return allowedCommand(keyword ? keyword.command : fuzzyCjkCommand(normalized, language), strict);
  }

  const haystack = ` ${normalized} `;
  const exact = phraseIndex(language).find((entry) => haystack.includes(` ${entry.phrase} `));

  if (exact) {
    return allowedCommand(exact.command, strict);
  }

  const spokenWords = normalized.split(' ').filter(Boolean);
  const command = improvisedCommand(spokenWords, language)
    || keywordCommand(spokenWords, language)
    || fuzzyKeywordCommand(spokenWords, language)
    || fuzzyCommand(spokenWords, language, 0.82);

  return allowedCommand(command, strict);
}

/**
 * Same as parseCommand, with a second chance: a transcript the selected language
 * does not know is tried against the four other vocabularies, so an English
 * word ("play", "start", "home") works whatever the language picked. Only an
 * unambiguous answer is accepted: two languages suggesting different commands
 * means the sentence is too vague to act on.
 *
 * @param {string} text transcript returned by the speech recognizer.
 * @param {string} language BCP 47 code, the one selected in the app.
 * @param {object} [options] passed to parseCommand.
 * @returns the matching command, or null.
 */
export function parseCommandAny (text, language, options = {}) {
  const direct = parseCommand(text, language, options);

  if (direct) {
    return direct;
  }

  const found = new Map();

  LANGUAGES.forEach((candidate) => {
    if (candidate.code === language) {
      return;
    }

    const command = parseCommand(text, candidate.code, options);

    if (command) {
      found.set(command.id, command);
    }
  });

  return found.size === 1 ? [...found.values()][0] : null;
}

/**
 * Axis (or "auto stroke") heard on its own and waiting for its move, with
 * what it targets: { scope: 'axis', axis } or { scope: 'auto' }. A sentence
 * that already matches a usual command is never taken as a bare prefix.
 */
export function parsePrefix (text, language, options = {}) {
  if (!options.extended || !text) {
    return null;
  }

  // A sentence that is already a command is never taken as a prefix.
  if (parseCommand(text, language, options) || parseCommand(text, language)) {
    return null;
  }

  const normalized = applyAliases(normalize(text, language), language);

  if (!normalized) {
    return null;
  }

  const index = extendedIndex(language);

  for (const axis of AUTO_AXIS_ORDER) {
    if (takePrefix(normalized, index.auto[axis], language)) {
      return { scope: 'auto', axis };
    }
  }

  const axis = EXTENDED_AXES.find((name) => Boolean(takePrefix(normalized, index.axes[name], language)));

  return axis ? { scope: 'axis', axis } : null;
}

/**
 * True when the sentence only names an axis (or auto stroke) and no move was
 * understood, so the next sentence can carry the move: "surge" … "tighter".
 */
export function isPrefixOnly (text, language, options = {}) {
  return Boolean(parsePrefix(text, language, options));
}

/** Repetitions of the matched command inside one transcript. */
function repeatCount (text, command) {
  let best = 1;

  LANGUAGES.forEach(({ code }) => {
    const phrases = command.phrases[code] || [];

    if (!phrases.length) {
      return;
    }

    const normalized = applyAliases(normalize(text, code), code);
    const words = isCjk(code) ? [] : normalized.split(' ').filter(Boolean);

    phrases.forEach((phrase) => {
      const cleaned = normalize(phrase, code);

      if (!cleaned) {
        return;
      }

      if (isCjk(code)) {
        best = Math.max(best, normalized.split(cleaned).length - 1);
      } else {
        best = Math.max(best, countWordRun(words, cleaned.split(' ').filter(Boolean)));
      }
    });
  });

  return Math.min(best, MAX_REPEATS);
}

/**
 * Like parseCommandAny, plus how many times the command was said. The
 * recognizer often returns "plus haut plus haut" as a single final result, so
 * the repetitions have to be counted to move the slider twice.
 *
 * @param {string} text transcript returned by the speech recognizer.
 * @param {string} language BCP 47 code, the one selected in the app.
 * @param {object} [options] passed to parseCommand.
 * @returns {{ command: object|null, count: number }}
 */
export function parseCommands (text, language, options = {}) {
  const command = parseCommandAny(text, language, options);

  if (!command) {
    return { command: null, count: 0 };
  }

  // Extended commands have no fixed phrase: the move itself was counted.
  if (command.group === 'extended') {
    return { command, count: Math.min(command.count || 1, MAX_REPEATS) };
  }

  return { command, count: repeatCount(text, command) };
}

/** Phrases shown in the help modal for one command in one language. */
export function helpPhrases (command, language, limit = 2) {
  return (command.phrases[language] || []).slice(0, limit).join(' / ');
}
