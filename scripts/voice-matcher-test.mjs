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
  COMMANDS, LANGUAGES, parseCommand, parseCommandAny, parseCommands,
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
  ['fr-FR', 'plus haut', 'stroke-up'],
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
  ['ja-JP', 'もっと速く', 'bpm-faster'],
  ['ja-JP', 'こんにちは', null],
  // 中文
  ['zh-CN', '开始', 'start'],
  ['zh-CN', '停止', 'stop'],
  ['zh-CN', '挺', 'stop'],
  ['zh-CN', '高', 'stroke-up'],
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

let failures = 0;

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

const total = CASES.length + CROSS_CASES.length + REPEAT_CASES.length;

console.log(`${total} transcripts, ${COMMANDS.length} commands, ${LANGUAGES.length} languages`);
console.log(failures === 0 ? 'ALL OK' : `${failures} failure(s)`);

process.exit(failures === 0 ? 0 : 1);
