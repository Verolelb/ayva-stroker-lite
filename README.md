# ayva-stroker-lite

A small web based stroker app powered by [Ayva.js](https://github.com/ayvasoftware/ayvajs) and Vue 3.

This repository is a personal fork of
[Ayva Stroker Lite](https://github.com/ayvasoftware/ayva-stroker-lite). The original
step-by-step guide can be found
[here](https://ayvajs.github.io/ayvajs-docs/tutorial-ayva-stroker-lite.html).

## Features

### Output panel

![Output panel: one limit slider and one max slider per axis, plus the ALL and max all master sliders](docs/output-panel.png)

Every axis (stroke, surge, sway, twist, roll, pitch) is controlled by two sliders:

- an **axis limit** slider (two handles) that clamps the axis' travel. The limits are
  pushed straight to the device through `ayva.updateLimits()`.
- a **max `<axis>`** slider (0-100 %) that caps how much of its full range that axis is
  allowed to use during free play. Exactly like the original Max Amplitude, the center of
  the motion also drifts randomly from one stroke to the next, so free play keeps moving
  around instead of repeating the same window forever.

Each axis also carries two checkboxes, one in front of each of its sliders:

- the left one decides whether the **ALL** slider drives that axis;
- the right one decides whether **max all** drives it.

An unchecked axis keeps its own values when a master slider moves. The two checkboxes on
the `ALL` row tick or untick their whole column at once. Everything starts ticked and is
remembered between sessions.

Two master sliders push one value to every axis at once:

- **ALL** applies the same min/max to the six axis limit sliders.
- **max all** applies the same value to the six max sliders.

The stroke axis keeps the historical `max-amplitude` name, so previously saved values and
scripts reading `parameters.maxAmplitude` keep working.

### Free play

- Random BPM range, switching either instantly or with continuous acceleration.
- Random pause intervals and durations, with a smooth deceleration/acceleration ramp on
  each side of every pause.
- Random pattern and transition durations.
- Optional default twist with its own range, phase and eccentricity.
- The built-in TempestStroke library, plus custom strokes and AyvaScript behaviors.
- Manual mode: trigger any stroke directly from the Strokes panel.

### Voice commands

The Output panel has a **Voice** button that listens through the browser's Web Speech
API (Chrome and Edge), a language picker (Français, English, Español, 日本語, 中文) and a
**Voice commands** link that opens the full phrase list. Saying a phrase moves the two
handles of the stroke or twist limit slider, stopped as well as during playback.

![Voice bar (microphone, language picker, status) and the command list in five languages](docs/voice-commands.png)

| Goal | Français | English | Español | 日本語 | 中文 |
| --- | --- | --- | --- | --- | --- |
| Stroke higher | plus haut | higher | más alto | もっと上 | 高一点 |
| Stroke lower | plus bas / moins haut | lower | más bajo | もっと下 | 低一点 |
| Stroke range wider | plus large | wider | más ancho | もっと広く | 宽一点 |
| Stroke range narrower | plus serré | narrower | más estrecho | もっと狭く | 窄一点 |
| Twist more | tourne plus | twist more | gira más | もっとひねって | 转多一点 |
| Twist less | tourne moins | twist less | gira menos | ひねりを弱く | 转少一点 |
| BPM faster | plus vite / accélère | faster / speed up | más rápido / acelera | もっと速く / 加速 | 快一点 / 加速 |
| BPM slower | moins vite / ralentis | slower / slow down | más lento / desacelera | もっと遅く / 減速 | 慢一点 / 减速 |
| Free play | lance / démarre | start / play | empieza / inicia | スタート | 开始 |
| Stop | arrête / stop | stop / pause | detente / alto | ストップ | 停止 |
| Home device | home / position initiale | home / go home | home / posición inicial | ホーム | 回家 |

`faster` and `slower` shift the whole BPM range (both handles), like dragging the range in
the Parameters panel. `start`, `stop` and `home` are the three playback buttons: they launch
free play, stop the motion, and send the device home.

How far one command moves things is adjustable at the bottom of the Voice commands window:
stroke height (0.05 of the 0–1 travel by default), stroke range and twist range (0.10 of
width each) and BPM (5). The new value applies to the next command, is clamped to sensible
bounds and is saved in the browser; **Reset to defaults** brings the shipped values back.

Matching is deliberately forgiving so commands can be improvised: accents, capitals and
punctuation are ignored, each language understands many variants of the same command, and
filler words are allowed. A sentence also matches when it contains every key word of a
phrase, in any order. Short commands can be said as a single word (`maison`, `haut`,
`large`, `stop`, `para`…), the recognizer's near misses are accepted (`moins larq` →
*moins large*, `tourne-moi` → *tourne moins*, `mason` → *maison*), and the two Japanese
kana spellings are treated alike. A transcript the selected language does not know is
tried against the other four vocabularies, so an English word (`play`, `start`, `home`)
works whatever the language picked, as long as only one command matches. `npm run
test:voice` replays a list of real transcripts in the five languages against the matcher.

### Browser support

Tested and working well with **Microsoft Edge**. Voice commands need the Web Speech
API, which Chrome and Edge provide.

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

The dev server listens on <http://localhost:8081>. On Windows, `lanceur.bat` installs the
dependencies on first run, starts that server and opens it directly in Microsoft Edge.

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Credits

Ayva Stroker Lite is created and maintained by
[ayvasoftware](https://github.com/ayvasoftware). All credit for the original app, the
Ayva.js library and the TempestStroke patterns goes to its authors.
