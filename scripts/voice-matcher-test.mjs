/**
 * Checks the voice matcher against transcripts, including the near misses the
 * recognizer actually produced ("Moins larq.", "Tourne-moi.", "Maison.").
 *
 * The app is not an ES module package, so the source is copied next to a .mjs
 * extension to import it. Run with `npm run test:voice`.
 */
import fs from 'fs';
import os from 'os';
import path from 'path';
import { pathToFileURL } from 'url';

/* eslint-disable no-console */

const source = path.join(process.cwd(), 'src', 'lib', 'voice-commands.js');
const copy = path.join(os.tmpdir(), `voice-commands-${process.pid}.mjs`);

fs.writeFileSync(copy, fs.readFileSync(source, 'utf8'));

const {
  COMMANDS, LANGUAGES, extendedExamples, isPrefixOnly, parseCommand, parseCommandAny, parseCommands, parsePrefix,
} = await import(pathToFileURL(copy).href);

/** [language, spoken transcript, expected command id or null] */
const CASES = [
  // Français
  ['fr-FR', 'Moins larq.', 'stroke-narrower'],
  ['fr-FR', 'Tourne-moi.', 'twist-less'],
  ['fr-FR', 'Maison.', 'home'],
  ['fr-FR', 'mason', 'home'],
  ['fr-FR', 'moins large', 'stroke-narrower'],
  ['fr-FR', 'plus large', 'stroke-wider'],
  ['fr-FR', 'courses plus serrées', 'stroke-narrower'],
  ['fr-FR', 'course plus serrée', 'stroke-narrower'],
  ['fr-FR', 'plus long', 'stroke-wider'],
  ['fr-FR', 'plus court', 'stroke-narrower'],
  ['fr-FR', 'plus haut', 'stroke-up'],
  ['fr-FR', 'plus à droite', 'stroke-up'],
  ['fr-FR', 'plus a droite', 'stroke-up'],
  ['fr-FR', 'à droite', 'stroke-up'],
  ['fr-FR', 'plus à gauche', 'stroke-down'],
  ['fr-FR', 'plus a gauche', 'stroke-down'],
  ['fr-FR', 'à gauche', 'stroke-down'],
  ['fr-FR', 'plus à droite plus à droite', 'stroke-up'],
  ['fr-FR', 'moins haut', 'stroke-down'],
  ['fr-FR', 'haut', 'stroke-up'],
  ['fr-FR', 'bas', 'stroke-down'],
  ['fr-FR', 'large', 'stroke-wider'],
  ['fr-FR', 'serré', 'stroke-narrower'],
  ['fr-FR', 'plus vite', 'bpm-faster'],
  ['fr-FR', 'moins vite', 'bpm-slower'],
  ['fr-FR', 'lent', 'bpm-slower'],
  ['fr-FR', 'lance', 'start'],
  ['fr-FR', 'arrête', 'stop'],
  ['fr-FR', 'rentre à la maison', 'home'],
  ['fr-FR', 'euh lance le free play maintenant', 'start'],
  ['fr-FR', 'je voudrais que tu arrêtes le mouvement', 'stop'],
  ['fr-FR', 'moins vite s’il te plaît', 'bpm-slower'],
  ['fr-FR', 'bonjour', null],
  ['fr-FR', 'la maison est grande', null],
  ['fr-FR', 'standard', null],
  ['fr-FR', 'play', 'start'],
  ['fr-FR', 'plaie', 'start'],
  ['fr-FR', 'plait', 'start'],
  // English
  ['en-US', 'higher', 'stroke-up'],
  ['en-US', 'more right', 'stroke-up'],
  ['en-US', 'to the right', 'stroke-up'],
  ['en-US', 'right', 'stroke-up'],
  ['en-US', 'more left', 'stroke-down'],
  ['en-US', 'to the left', 'stroke-down'],
  ['en-US', 'left', 'stroke-down'],
  ['en-US', 'hire', 'stroke-up'],
  ['en-US', 'make it higher please', 'stroke-up'],
  ['en-US', 'lower', 'stroke-down'],
  ['en-US', 'wider', 'stroke-wider'],
  ['en-US', 'tighter', 'stroke-narrower'],
  ['en-US', 'faster', 'bpm-faster'],
  ['en-US', 'slower', 'bpm-slower'],
  ['en-US', 'stop it', 'stop'],
  ['en-US', 'please stop it now', 'stop'],
  ['en-US', 'go home', 'home'],
  ['en-US', 'home', 'home'],
  ['en-US', 'start', 'start'],
  ['en-US', 'hello there', null],
  // Español
  ['es-ES', 'para', 'stop'],
  ['es-ES', 'para arriba', 'stroke-up'],
  ['es-ES', 'más alto', 'stroke-up'],
  ['es-ES', 'más a la derecha', 'stroke-up'],
  ['es-ES', 'a la derecha', 'stroke-up'],
  ['es-ES', 'más a la izquierda', 'stroke-down'],
  ['es-ES', 'a la izquierda', 'stroke-down'],
  ['es-ES', 'mas bajo', 'stroke-down'],
  ['es-ES', 'más ancho', 'stroke-wider'],
  ['es-ES', 'más estrecho', 'stroke-narrower'],
  ['es-ES', 'más rápido', 'bpm-faster'],
  ['es-ES', 'más lento', 'bpm-slower'],
  ['es-ES', 'detente', 'stop'],
  ['es-ES', 'para el movimiento', 'stop'],
  ['es-ES', 'vuelve a casa', 'home'],
  ['es-ES', 'empieza', 'start'],
  ['es-ES', 'hola', null],
  // 日本語
  ['ja-JP', 'スタート', 'start'],
  ['ja-JP', 'すたーと', 'start'],
  ['ja-JP', 'ストップ', 'stop'],
  ['ja-JP', 'とめて', 'stop'],
  ['ja-JP', 'ホームに戻って', 'home'],
  ['ja-JP', 'ホーム', 'home'],
  ['ja-JP', 'もっと上', 'stroke-up'],
  ['ja-JP', 'もっと右', 'stroke-up'],
  ['ja-JP', '右に', 'stroke-up'],
  ['ja-JP', 'もっと左', 'stroke-down'],
  ['ja-JP', '左に', 'stroke-down'],
  ['ja-JP', 'もっと速く', 'bpm-faster'],
  ['ja-JP', 'こんにちは', null],
  // 中文
  ['zh-CN', '开始', 'start'],
  ['zh-CN', '停止', 'stop'],
  ['zh-CN', '挺', 'stop'],
  ['zh-CN', '高', 'stroke-up'],
  ['zh-CN', '向右', 'stroke-up'],
  ['zh-CN', '往右', 'stroke-up'],
  ['zh-CN', '向左', 'stroke-down'],
  ['zh-CN', '往左', 'stroke-down'],
  ['zh-CN', '低一点', 'stroke-down'],
  ['zh-CN', '宽一点', 'stroke-wider'],
  ['zh-CN', '窄一点', 'stroke-narrower'],
  ['zh-CN', '快一点', 'bpm-faster'],
  ['zh-CN', '回到原位', 'home'],
  ['zh-CN', '你好', null],
];

/** [selected language, spoken transcript, expected command id or null] */
const CROSS_CASES = [
  ['fr-FR', 'play', 'start'],
  ['fr-FR', 'start', 'start'],
  ['fr-FR', 'up', 'stroke-up'],
  ['fr-FR', 'down', 'stroke-down'],
  ['fr-FR', 'wider', 'stroke-wider'],
  ['fr-FR', 'faster', 'bpm-faster'],
  ['es-ES', 'play', 'start'],
  ['ja-JP', 'play', 'start'],
  ['zh-CN', 'stop', 'stop'],
  ['en-US', 'maison', 'home'],
  ['zh-CN', 'moins large', 'stroke-narrower'],
  ['fr-FR', 'la maison est grande', null],
  ['fr-FR', 'bonjour', null],
  ['fr-FR', 'tempête', null],
];

/** [language, spoken transcript, expected command id, expected repeats] */
const REPEAT_CASES = [
  ['fr-FR', 'plus haut', 'stroke-up', 1],
  ['fr-FR', 'plus haut plus haut', 'stroke-up', 2],
  ['fr-FR', 'Plus haut, plus haut.', 'stroke-up', 2],
  ['fr-FR', 'plus haut plus haut plus haut', 'stroke-up', 3],
  ['fr-FR', 'plus vite plus vite', 'bpm-faster', 2],
  ['fr-FR', 'lance lance', 'start', 2],
  ['fr-FR', 'plus haut plus haut plus haut plus haut plus haut plus haut', 'stroke-up', 5],
  ['en-US', 'higher higher', 'stroke-up', 2],
  ['es-ES', 'más alto más alto', 'stroke-up', 2],
  ['ja-JP', 'もっと上もっと上', 'stroke-up', 2],
  ['zh-CN', '高一点高一点', 'stroke-up', 2],
  ['fr-FR', 'bonjour bonjour', null, 0],
];

/** [language, spoken transcript, expected command id or null], option ON. */
/** [language, spoken transcript, expected command id, expected repeats], option ON. */
const EXTENDED_REPEAT_CASES = [
  ['fr-FR', 'course plus large plus large', 'stroke-wider', 2],
  ['fr-FR', 'course plus haut plus haut plus haut', 'stroke-up', 3],
  ['fr-FR', 'course auto plus vite plus vite', 'auto-faster', 2],
  ['fr-FR', 'course plus large plus large plus large plus large plus large plus large', 'stroke-wider', 5],
  ['fr-FR', 'course plus large', 'stroke-wider', 1],
  ['fr-FR', 'course plus long plus long', 'stroke-wider', 2],
  ['fr-FR', 'latéral plus à droite plus à droite', 'sway-up', 2],
  ['en-US', 'surge tighter tighter', 'surge-narrower', 2],
  ['en-US', 'auto stroke faster faster', 'auto-faster', 2],
  ['es-ES', 'carrera más ancha más ancha', 'stroke-wider', 2],
  ['ja-JP', 'ストロークもっと広くもっと広く', 'stroke-wider', 2],
  ['zh-CN', '行程宽一点宽一点', 'stroke-wider', 2],
  ['zh-CN', '自动行程快一点快一点', 'auto-faster', 2],
];

const EXTENDED_CASES = [
  // Français
  ['fr-FR', 'course plus large', 'stroke-wider'],
  ['fr-FR', 'course plus haut', 'stroke-up'],
  ['fr-FR', 'course plus bas', 'stroke-down'],
  ['fr-FR', 'avance plus serré', 'surge-narrower'],
  ['fr-FR', 'roulis plus haut', 'roll-up'],
  ['fr-FR', 'latéral plus bas', 'sway-down'],
  ['fr-FR', 'tangage plus large', 'pitch-wider'],
  // "tangage" heard as "t'engages" must move the pitch axis, never the stroke.
  ['fr-FR', "t'engages plus large", 'pitch-wider'],
  ['fr-FR', 't engages plus large', 'pitch-wider'],
  ['fr-FR', 'tengages plus haut', 'pitch-up'],
  ['fr-FR', 'tengages plus serré', 'pitch-narrower'],
  ['fr-FR', 'torsion plus bas', 'twist-down'],
  ['fr-FR', 'torsion plus vite', 'twist-faster'],
  ['fr-FR', 'torsion moins vite', 'twist-slower'],
  ['fr-FR', 'course plus vite', 'stroke-faster'],
  ['fr-FR', 'roulis moins vite', 'roll-slower'],
  ['fr-FR', 'course auto active', 'auto-on'],
  ['fr-FR', 'course auto désactive', 'auto-off'],
  ['fr-FR', 'course auto plus vite', 'auto-faster'],
  ['fr-FR', 'course auto plus lent', 'auto-slower'],
  ['fr-FR', 'course auto plus large', 'auto-larger'],
  ['fr-FR', 'course auto moins large', 'auto-smaller'],
  ['fr-FR', 'course auto plus serré', 'auto-smaller'],
  ['fr-FR', 'course auto plus bas', 'auto-down'],
  ['fr-FR', 'course auto plus haut', 'auto-up'],
  ['fr-FR', 'course auto moins haut', 'auto-down'],
  ['fr-FR', 'course auto plus arrondie', 'auto-rounder'],
  ['fr-FR', 'course auto plus pointue', 'auto-pointier'],
  ['fr-FR', 'avance auto active', 'auto-surge-on'],
  ['fr-FR', 'avance auto désactive', 'auto-surge-off'],
  ['fr-FR', 'avance auto plus vite', 'auto-surge-faster'],
  ['fr-FR', 'avance auto plus large', 'auto-surge-larger'],
  ['fr-FR', 'avance auto plus arrondie', 'auto-surge-rounder'],
  ['fr-FR', 'latéral auto active', 'auto-sway-on'],
  ['fr-FR', 'latéral auto plus vite', 'auto-sway-faster'],
  ['fr-FR', 'latéral auto plus à droite', 'auto-sway-up'],
  ['fr-FR', 'latéral auto plus pointue', 'auto-sway-pointier'],
  ['fr-FR', 'avance plus large', 'surge-wider'],
  ['en-US', 'auto surge on', 'auto-surge-on'],
  ['en-US', 'auto surge faster', 'auto-surge-faster'],
  ['en-US', 'auto sway on', 'auto-sway-on'],
  ['en-US', 'auto sway rounder', 'auto-sway-rounder'],
  ['es-ES', 'avance automático activar', 'auto-surge-on'],
  ['es-ES', 'lateral automático más rápido', 'auto-sway-faster'],
  ['ja-JP', '自動サージオン', 'auto-surge-on'],
  ['ja-JP', '自動スウェイもっと速く', 'auto-sway-faster'],
  ['zh-CN', '自动前后开', 'auto-surge-on'],
  ['zh-CN', '自动左右快一点', 'auto-sway-faster'],
  ['fr-FR', 'master plus large', 'master-wider'],
  ['fr-FR', 'master plus bas', 'master-down'],
  ['fr-FR', 'tous plus serré', 'master-narrower'],
  ['fr-FR', 'maître plus haut', 'master-up'],
  ['fr-FR', 'cour plus large', 'stroke-wider'],
  ['fr-FR', 'course plus bat', 'stroke-down'],
  ['fr-FR', 'courses plus serrées', 'stroke-narrower'],
  ['fr-FR', 'course plus serrée', 'stroke-narrower'],
  // Extended mode: a move said alone does nothing (the axis must come first).
  ['en-US', 'higher up', null],
  ['en-US', 'make it tighter', null],
  ['es-ES', 'más arriba', null],
  ['es-ES', 'hazlo más ancho', null],
  ['ja-JP', 'もっと上げて', null],
  ['ja-JP', 'ストロークもっと広げて', 'stroke-wider'],
  ['zh-CN', '抬高一点', null],
  ['zh-CN', '扩大一点', null],
  ['zh-CN', '放慢一点', null],
  ['en-US', 'master wider', 'master-wider'],
  ['en-US', 'all tighter', 'master-narrower'],
  ['en-US', 'auto stroke higher', 'auto-up'],
  ['en-US', 'auto stroke lower', 'auto-down'],
  ['en-US', 'auto stroke rounder', 'auto-rounder'],
  ['en-US', 'auto stroke pointier', 'auto-pointier'],
  ['es-ES', 'master más ancha', 'master-wider'],
  ['es-ES', 'carrera automática más alto', 'auto-up'],
  ['es-ES', 'carrera automática más redonda', 'auto-rounder'],
  ['ja-JP', 'マスターもっと上', 'master-up'],
  ['ja-JP', '自動ストロークもっと下', 'auto-down'],
  ['ja-JP', '自動ストロークもっと丸く', 'auto-rounder'],
  ['zh-CN', '主控宽一点', 'master-wider'],
  ['zh-CN', '自动行程高一点', 'auto-up'],
  ['zh-CN', '自动行程圆一点', 'auto-rounder'],
  ['fr-FR', 'augmente la course', null],
  ['fr-FR', 'plus haut', null],
  ['fr-FR', 'plus à droite', null],
  ['fr-FR', 'plus à gauche', null],
  ['en-US', 'right', null],
  ['en-US', 'left', null],
  ['fr-FR', 'twist plus', null],
  ['fr-FR', 'plus serré', null],
  ['fr-FR', 'moins large', null],
  ['fr-FR', 'bonjour', null],
  // English
  ['en-US', 'stroke wider', 'stroke-wider'],
  ['en-US', 'stroke faster', 'stroke-faster'],
  ['en-US', 'surge tighter', 'surge-narrower'],
  ['en-US', 'roll wider', 'roll-wider'],
  ['en-US', 'pitch lower', 'pitch-down'],
  ['en-US', 'sway higher', 'sway-up'],
  ['en-US', 'twist more', null],
  ['en-US', 'auto stroke on', 'auto-on'],
  ['en-US', 'autostroke faster', 'auto-faster'],
  ['en-US', 'auto stroke larger', 'auto-larger'],
  ['en-US', 'auto stroke off', 'auto-off'],
  ['en-US', 'auto stroke smaller', 'auto-smaller'],
  ['en-US', 'auto stroke slower', 'auto-slower'],
  ['en-US', 'go home', 'home'],
  ['en-US', 'stop', 'stop'],
  ['en-US', 'faster', null],
  // Español
  ['es-ES', 'carrera más ancha', 'stroke-wider'],
  ['es-ES', 'avance más estrecho', 'surge-narrower'],
  ['es-ES', 'balanceo más alto', 'roll-up'],
  ['es-ES', 'carrera automática más rápido', 'auto-faster'],
  ['es-ES', 'carrera automática activar', 'auto-on'],
  // 日本語
  ['ja-JP', 'ストロークもっと広く', 'stroke-wider'],
  ['ja-JP', 'ロールもっと上', 'roll-up'],
  ['ja-JP', '自動ストロークオン', 'auto-on'],
  ['ja-JP', '自動ストロークもっと速く', 'auto-faster'],
  // 中文
  ['zh-CN', '行程宽一点', 'stroke-wider'],
  ['zh-CN', '翻滚高一点', 'roll-up'],
  ['zh-CN', '前后低一点', 'surge-down'],
  ['zh-CN', '自动行程开', 'auto-on'],
  ['zh-CN', '自动行程快一点', 'auto-faster'],
  // Cross-language (axis said in the language selected, or in English)
  ['fr-FR', 'stroke wider', 'stroke-wider'],
  ['fr-FR', 'roll tighter', 'roll-narrower'],
  // "moins large" narrows, never widens
  ['fr-FR', 'course moins large', 'stroke-narrower'],
  ['fr-FR', 'moins large', null],
  ['fr-FR', 'avance moins large', 'surge-narrower'],
  ['fr-FR', 'course moins serré', 'stroke-wider'],
  ['fr-FR', 'course moins étroit', 'stroke-wider'],
  ['es-ES', 'carrera menos grande', 'stroke-narrower'],
  ['es-ES', 'avance menos ancho', 'surge-narrower'],
  // Aliases and extra phrases in every language
  ['fr-FR', 'cour plus large', 'stroke-wider'],
  ['fr-FR', 'course plus bat', 'stroke-down'],
  ['fr-FR', 'plus basse', null],
  ['en-US', 'widda', null],
  ['es-ES', 'más altos', null],
  ['zh-CN', '暫停', 'stop'],
  ['zh-CN', '行程擴大一點', 'stroke-wider'],
  ['ja-JP', 'もっとあげて', null],
  ['fr-FR', 't\'engages', null],
  ['fr-FR', 'course auto plus vite', 'auto-faster'],
  ['fr-FR', 'course plus serrée plus serrée', 'stroke-narrower'],
  ['fr-FR', 'course plus long', 'stroke-wider'],
  ['fr-FR', 'course plus longues', 'stroke-wider'],
  ['fr-FR', 'course plus court', 'stroke-narrower'],
  ['fr-FR', 'course plus courte', 'stroke-narrower'],
  ['fr-FR', 'latéral plus à droite', 'sway-up'],
  ['fr-FR', 'latéral plus à gauche', 'sway-down'],
  ['fr-FR', 'latéral à droite', 'sway-up'],
  ['en-US', 'sway right', 'sway-up'],
  ['en-US', 'sway left', 'sway-down'],
  ['en-US', 'stroke longer', 'stroke-wider'],
  ['es-ES', 'carrera más larga', 'stroke-wider'],
  ['es-ES', 'lateral más a la derecha', 'sway-up'],
  ['ja-JP', 'ストロークもっと長く', 'stroke-wider'],
  ['zh-CN', '行程短一点', 'stroke-narrower'],
  // Near misses accepted for axis names and moves
  ['fr-FR', 'course plus lard', 'stroke-wider'],
  ['fr-FR', 'course moins lard', 'stroke-narrower'],
  ['fr-FR', 'stroque plus large', 'stroke-wider'],
  ['fr-FR', 'course plus eau', 'stroke-up'],
  ['fr-FR', 'rouli plus haut', 'roll-up'],
  ['fr-FR', 'course auto plus vite', 'auto-faster'],
  ['en-US', 'strok wider', 'stroke-wider'],
  ['en-US', 'surdge tighter', 'surge-narrower'],
  ['en-US', 'role wider', 'roll-wider'],
  ['en-US', 'auto strok faster', 'auto-faster'],
  ['es-ES', 'carera más ancha', 'stroke-wider'],
];

/** [language, sentence, expected isPrefixOnly answer], option ON. */
const PREFIX_CASES = [
  ['fr-FR', 'course', true],
  ['fr-FR', 'tangage', true],
  ['fr-FR', "t'engages", true],
  ['fr-FR', 'tengages', true],
  ['fr-FR', 'avance', true],
  ['fr-FR', 'course auto', true],
  ['fr-FR', 'stroque', true],
  ['fr-FR', 'augmente la course', false],
  ['fr-FR', 'plus serré', false],
  ['fr-FR', 'courses plus serrées', false],
  ['fr-FR', 'bonjour', false],
  ['en-US', 'surge', true],
  ['en-US', 'auto stroke', true],
  ['en-US', 'surge tighter', false],
  ['es-ES', 'carrera', true],
  ['ja-JP', 'ストローク', true],
  ['zh-CN', '行程', true],
  ['zh-CN', '自动行程', true],
  ['fr-FR', 'master', true],
  ['fr-FR', 'tous', true],
  ['en-US', 'master', true],
  ['es-ES', 'master', true],
  ['zh-CN', '主控', true],
];

/** Same sentences with the option OFF: only the usual commands, never an axis prefix. */
const EXTENDED_OFF_CASES = [
  ['en-US', 'surge tighter', 'stroke-narrower'],
  ['en-US', 'auto stroke faster', 'bpm-faster'],
  ['fr-FR', 'course plus large', 'stroke-wider'],
  ['fr-FR', 'course auto plus vite', 'bpm-faster'],
  ['en-US', 'stroke wider', 'stroke-wider'],
  // Auto block on/off works without the extended option.
  ['fr-FR', 'course auto active', 'auto-on'],
  ['fr-FR', 'course auto désactive', 'auto-off'],
  ['fr-FR', 'avance auto active', 'auto-surge-on'],
  ['fr-FR', 'avance auto désactiver', 'auto-surge-off'],
  ['fr-FR', 'latéral auto active', 'auto-sway-on'],
  ['fr-FR', 'latéral auto désactiver', 'auto-sway-off'],
  ['en-US', 'auto surge on', 'auto-surge-on'],
  ['en-US', 'auto sway off', 'auto-sway-off'],
];

let failures = 0;

PREFIX_CASES.forEach(([language, spoken, expected]) => {
  const found = isPrefixOnly(spoken, language, { extended: true });

  if (found !== expected) {
    failures += 1;
    console.log(`FAIL (prefix) [${language}] "${spoken}" -> ${found} (expected ${expected})`);
  }
});

if (isPrefixOnly('course', 'fr-FR') !== false) {
  failures += 1;
  console.log('FAIL (prefix) "course" with the option off must not count as a prefix');
}

/** [language, sentence, expected prefix target] */
const PREFIX_TARGET_CASES = [
  ['fr-FR', 'roulis', { scope: 'axis', axis: 'roll' }],
  ['fr-FR', "t'engages", { scope: 'axis', axis: 'pitch' }],
  ['fr-FR', 'course auto', { scope: 'auto', axis: 'stroke' }],
  ['fr-FR', 'avance auto', { scope: 'auto', axis: 'surge' }],
  ['fr-FR', 'latéral auto', { scope: 'auto', axis: 'sway' }],
  ['en-US', 'auto sway', { scope: 'auto', axis: 'sway' }],
  ['fr-FR', 'master', { scope: 'axis', axis: 'master' }],
  ['en-US', 'surge', { scope: 'axis', axis: 'surge' }],
  ['fr-FR', 'plus serré', null],
];

PREFIX_TARGET_CASES.forEach(([language, spoken, expected]) => {
  const found = parsePrefix(spoken, language, { extended: true });
  const same = JSON.stringify(found) === JSON.stringify(expected);

  if (!same) {
    failures += 1;
    console.log(`FAIL (prefix target) [${language}] "${spoken}" -> ${JSON.stringify(found)} (expected ${JSON.stringify(expected)})`);
  }
});

EXTENDED_REPEAT_CASES.forEach(([language, spoken, expected, repeats]) => {
  const { command, count } = parseCommands(spoken, language, { extended: true });
  const found = command ? command.id : null;

  if (found !== expected || count !== repeats) {
    failures += 1;
    console.log(`FAIL (extended repeat) [${language}] "${spoken}" -> ${found} x${count} (expected ${expected} x${repeats})`);
  }
});

EXTENDED_CASES.forEach(([language, spoken, expected]) => {
  const { command } = parseCommands(spoken, language, { extended: true });
  const found = command ? command.id : null;

  if (found !== expected) {
    failures += 1;
    console.log(`FAIL (extended) [${language}] "${spoken}" -> ${found} (expected ${expected})`);
  }
});

EXTENDED_OFF_CASES.forEach(([language, spoken, expected]) => {
  const { command } = parseCommands(spoken, language);
  const found = command ? command.id : null;

  if (found !== expected) {
    failures += 1;
    console.log(`FAIL (extended off) [${language}] "${spoken}" -> ${found} (expected ${expected})`);
  }
});

LANGUAGES.forEach(({ code }) => {
  const examples = extendedExamples(code);

  Object.entries(examples).forEach(([key, value]) => {
    if (!value) {
      failures += 1;
      console.log(`FAIL extendedExamples(${code}).${key} is empty`);
    }
  });
});

CASES.forEach(([language, spoken, expected]) => {
  const command = parseCommand(spoken, language);
  const found = command ? command.id : null;

  if (found !== expected) {
    failures += 1;
    console.log(`FAIL [${language}] "${spoken}" -> ${found} (expected ${expected})`);
  }
});

CROSS_CASES.forEach(([language, spoken, expected]) => {
  const command = parseCommandAny(spoken, language);
  const found = command ? command.id : null;

  if (found !== expected) {
    failures += 1;
    console.log(`FAIL (any) [${language}] "${spoken}" -> ${found} (expected ${expected})`);
  }
});

REPEAT_CASES.forEach(([language, spoken, expected, repeats]) => {
  const { command, count } = parseCommands(spoken, language);
  const found = command ? command.id : null;

  if (found !== expected || count !== repeats) {
    failures += 1;
    console.log(`FAIL (repeat) [${language}] "${spoken}" -> ${found} x${count} (expected ${expected} x${repeats})`);
  }
});

// Every command must be available in every language.
COMMANDS.forEach((command) => {
  LANGUAGES.forEach((language) => {
    const phrases = command.phrases[language.code] || [];

    if (!phrases.length) {
      failures += 1;
      console.log(`FAIL ${command.id} has no ${language.code} phrase`);
    }
  });
});

const total = CASES.length + CROSS_CASES.length + REPEAT_CASES.length
  + EXTENDED_CASES.length + EXTENDED_REPEAT_CASES.length + EXTENDED_OFF_CASES.length
  + PREFIX_CASES.length + PREFIX_TARGET_CASES.length + 1;

console.log(`${total} transcripts, ${COMMANDS.length} commands, ${LANGUAGES.length} languages`);
console.log(failures === 0 ? 'ALL OK' : `${failures} failure(s)`);

process.exit(failures === 0 ? 0 : 1);
