# ayva-stroker-lite

**English** | [Français](README.fr.md)

[![Download Portable .exe](https://img.shields.io/badge/Download-Portable%20.exe-blue?style=plastic)](https://github.com/Verolelb/ayva-stroker-lite/releases/latest/download/AyvaStrokerLite-v1.80.0.exe) [![Support me on Ko-fi](https://img.shields.io/badge/Support%20me%20on-Ko--fi-72a4f2?style=plastic&logo=kofi&logoColor=white)](https://ko-fi.com/Y1S32DARR7)

💡 **Easy use**: portable app in one exe file, nothing to install. On launch, it offers to install what is missing automatically (Microsoft Edge, USB-SERIAL CH340 driver).

![On-screen gamepad view: controller drawing with the left stick, LB, A and X highlighted, next to the 3D model](docs/en/gamepad-view.png)

A small web based stroker app powered by [Ayva.js](https://github.com/ayvasoftware/ayvajs) and Vue 3.

## What's new

- 🌀 **The twist holds its position during a pause**: during a random Free Play pause, the twist stays frozen at the position it had when the pause started, then resumes from that same position. It is no longer pulled back to the stroke's own twist position.
- ⏸️ **Pauses freeze the auto blocks too**: during a random Free Play pause, the window of the auto stroke, auto surge and auto sway blocks stops as well and resumes from the same point when the motion starts again. The device stays still for the whole pause.
- ↔️ **Auto surge and auto sway: same system as auto stroke**: the auto BPM now sets only the speed of the window gliding between the barriers. The axis keeps following the played stroke at the main BPM, inside the window, like auto stroke does.
- ☕ **Ko-fi support button**: the bottom-right support button now opens Ko-fi (“Support me on Ko-fi”, Ko-fi blue) instead of PayPal. The start message also points to Ko-fi.
- 🕹️ **Gamepad always fully visible**: the on-screen pad now sits below the Output panel and moves beside it when the window is too short, so Advanced mode and expanded auto blocks cannot cover it.
- 🖱️ **Movements panel fully visible**: the Strokes panel shows its whole list instead of being cut by its own scrollbar; the right column scrolls when the window is short.
- 🎚️ **BPM range from 0**: the BPM range slider in the right panel can now go down to 0 (its low value stopped at 10).
- 🧩 **No sudden move when turning on Advanced mode**: showing the auto blocks no longer resets the stroke, surge or sway window.
- 🌀 **Twist choice in manual mode too**: “Twist always on / off / random” now also applies to a stroke launched directly from the list, not only in Free Play.
- 🛡️ **Free Play never stays blocked**: starting is refused while no movement is loaded, and unreadable saved settings no longer prevent the movement list from loading.
- 🎯 **No more position jumps when the stroke changes**: the twist no longer restarts from another point when a stroke changes (its settings glide during the transition); auto surge and auto sway stay driven by their wave during transitions and start moves, without very fast position changes.
- 🎤 **“twist faster” / “twist slower”**: these voice commands (Extended option on) move both handles of the twist BPM slider to the right or left, without touching the main BPM.
- 🧩 **“Advanced mode” button**: at the top right of the Output panel. Off by default, it hides the three auto blocks (stroke, surge, sway), turns them off completely and ignores their voice commands. When on, it shows the three blocks collapsed; you can then expand, adjust and control them by voice. The choice is saved.
- 🎚️ **Smoother auto and twist speeds**: when “Smoother BPM changes” is checked, a new BPM drawn during a transition (auto surge, auto sway, auto stroke or twist) now restarts from the current speed instead of jumping at once. No more speed jerks in auto surge and twist.
- 🌀 **Twist filter in Strokes**: three exclusive checkboxes at the top of the Strokes panel (bottom right). “Twist always on” only picks strokes with twist, “Twist always off” only picks strokes without twist (twist forced to rest, even if “Default Twist” is checked), “Random twist” picks among all strokes. The choice is saved. If no stroke of the wanted kind is enabled, the app uses the active strokes (twist added in always-on mode, removed in always-off mode).
- 🛡️ **Safer SR6 connection**: on connect, the device no longer jumps to the home position. A slow TCode speed command (0.12 axis per second) glides it to the home position (about 4 s for half a stroke) from its current position; live outputs are enabled only when that move is over, and Play / Home are blocked during it.
- 🎚️ **Smoother BPM changes**: new checkbox under “BPM Range” in the right panel. When checked, every BPM change follows an S curve (duration proportional to the gap, 0.7 to 2.5 s): main BPM between two strokes, auto stroke/surge/sway BPM and twist BPM. When unchecked, changes stay immediate.
- 🎤 **Auto block voice commands without the extended option**: “auto stroke on” / “off”, “auto surge on” / “off” and “auto sway on” / “off” work directly, with or without the extended option.
- 🌀 **Truly independent twist BPM**: the twist is driven at its own speed for the whole playback, transitions and start moves included, without following the stroke BPM or transition moves. The saved bounds are loaded from launch.
- ↔️ **Auto surge and auto sway now act on their axes**: surge and sway are driven directly by their auto block. The axis sweeps the gliding window between the barriers at the auto BPM, instead of only moving the limits.
- 🌀 **Independent twist BPM**: just below the `twist` row, a **twist BPM** slider sets the twist speed independently from the main BPM. Two handles, low bound and high bound (1 to 120 BPM, minimum gap 0.1): on each twist round trip, the speed is drawn between the two bounds; the middle bar moves both handles together. The twist keeps its range, phase and eccentricity (default twist or a twisting stroke).
- 🎢 **Auto surge and auto sway**: the surge and sway axes now have the same automatic block as auto stroke (barriers, two-bound auto BPM, shape), with the voice commands “auto surge…” and “auto sway…”. The auto stroke, auto surge and auto sway blocks fold: collapsed, they take one line with their checkbox; expanded, they show all options. The open/collapsed state is remembered.
- 🎚️ **Auto stroke BPM** now has two handles, a low bound and a high bound, that can be brought as close as 0.1 BPM: on each round trip, the speed is drawn between the two bounds. You can also drag the middle bar to move both handles together, like on the other sliders. “auto stroke faster / slower” shifts both bounds.
- ⚡ **Faster SR6 connection in the exe**: the exe finds and opens the USB-SERIAL CH340 port by itself. The Edge “Searching for devices…” window no longer appears for the SR6 or OSR2: one click connects. Other serial ports (or the hosted site) still use the usual Edge window.
- ↔️ “more right” / “more left” (“plus à droite” / “plus à gauche”) now work in normal mode too, like “higher” / “lower”. In extended mode they still move the sway axis when it is selected.
- ♻️ **Reset Settings** in the settings menu (gear icon): after a confirmation, clears all preferences, voice settings and custom data, then reloads the app as on a first launch.
- 📂 **Open Settings Folder** in the settings menu (gear icon): opens the folder where the app keeps its preferences (the Edge profile used by the exe).
- 🕹️ The on-screen gamepad drawing now sits below the Output panel, so the auto stroke block never covers it.
- 💬 The “?” popup, the Extended commands box and this README explain the two ways to use an axis: axis and move in the same phrase (“roll higher”), or axis alone then only the move (“roll”, then “tighter”). The axis stays selected for 8 seconds after each move, so moves can be chained without repeating the axis.
- 📏 New words for the range: “plus long / plus longue / plus longues” and “plus court / plus courte / plus courtes”, like “plus large / plus serré”.
- ↔️ “plus à droite” and “plus à gauche”, like “plus haut / plus bas”: with “latéral” selected, the bar shows “Plus à droite (latéral)” or “Plus à gauche (latéral)”. These words work in all five languages.
- 🔔 Louder and longer confirmation beeps, played as a normal sound (small embedded audio file, with Web Audio as fallback). The beep also confirms the usual commands when the option is on, and sound unlocks on the first click or key press in the window.
- 💬 The “?” popup and the Extended commands box now say: say the axis, wait until it is selected, then say the move.
- 🎯 In Extended commands mode, a move only applies when its axis was heard before: “roll” then “tighter” selects roll ("Axis selected: roll" banner and highlighted row), and a lone “tighter” no longer moves the stroke. The selection stays active for a few seconds after each move.
- 🔔 “Beeps” option in the voice bar: a low beep when the axis (or auto stroke) is selected, a higher beep when the move is applied.
- 🗣️ “courses plus serrées” and “course plus serrée” are recognized (plural and feminine forms of “serré”).
- 🌐 The whole interface is translated into English, Français, Español and 中文.
- 🎚️ Two new Master sliders (Master and max master) drive all six axes at once.
- ↔️ You can grab the coloured bar of a slider and move both points together, without moving them one by one.
- 🎮 Any gamepad works: left stick drives the stroke, right stick drives the BPM range, A/Cross is play/stop, X/Square goes home.
- 🕹️ A live gamepad drawing on screen shows your sticks and buttons in real time.
- 🎤 Voice commands move the sliders and control playback in five languages.
- 🎚️ Voice `master` commands (`master wider`, `master lower`, `all tighter`) move the Master slider itself: only the axes with their left checkbox ticked follow it (stroke stays out while auto stroke is on), exactly like dragging it.
- 🎛️ Auto stroke voice commands drive its barrier and shape sliders (`auto stroke larger`, `auto stroke higher`, `auto stroke rounder`), and `plus large` / `moins large` change the auto stroke length inside its barriers.
- 🎤 More reliable listening: words heard in a sentence are kept even when the session closes before it ends (they are used instead of being lost), the microphone restarts faster after a silence, and a stuck session (that never starts or never ends) restarts by itself. A temporary microphone error is retried before giving up. Listening stays on from one launch to the next.
- 🗣️ "Tangage" heard as "t'engages" no longer moves the stroke: it is recognized as pitch. More near-miss variants added in all five languages.
- 🎤 Recognition: more near-miss words and phrases in all five languages (traditional Chinese too), extended commands count repeats (`stroke wider wider` moves twice), and the voice log stores the recognizer confidence.
- 🎤 Fewer microphone cut-offs: a short silence restart no longer shows “Reconnecting…”, transient network or busy-microphone errors retry on their own, and the voice log records the number of session restarts.
- 🪟 The Voice Commands window is now a floating panel you can drag while the app keeps running; the **Extended** checkbox is in the voice bar with a short help bubble, an axis name said alone waits for the next move (“surge” … “tighter”), and near misses are accepted better.
- 🗣️ An optional "Extended commands" mode in the Voice Commands window: say an axis name first, then the move (`stroke wider`, `surge tighter`, `roll higher`…), plus `auto stroke on / off`, `faster / slower`, `larger / smaller`.
- 🌀 Strokes are grouped by category with one checkbox per family, plus an "Extra strokes" section with seven themed move sets.
- ⏱️ Pauses can last up to 160 s and the shortest pattern is now 0.5 s.
- 🪟 `launcher.bat` installs dependencies, starts the server and opens the app in Edge on Windows.
- ⬆️ The app checks for updates at startup. An **Update** button at the bottom right, next to the version number, checks again, and the exe downloads and restarts on the new version by itself.
- 🛠️ At startup, the exe checks that nothing is missing (Microsoft Edge, USB-SERIAL CH340 driver) and offers to download and install what is missing automatically.
- 🎢 An "auto stroke" option under "stroke": the selected stroke window glides by itself between a low point and a high point, as a sine at its own BPM, with an adjustable shape (pointed to rounded).

🐛 Found a bug? Open an issue on GitHub.

This repository is a personal fork of
[Ayva Stroker Lite](https://github.com/ayvasoftware/ayva-stroker-lite). The original
step-by-step guide can be found
[here](https://ayvajs.github.io/ayvajs-docs/tutorial-ayva-stroker-lite.html).

## Features

### Interface and languages

![English interface with the language menu open: Master sliders, translated panels and the Gamepad button](docs/en/language.png)

The whole interface is translated into English, Français, Español and 中文, picked with the
🌐 language button at the bottom left. The two master sliders are called **Master** and
**max master** (主控 in Chinese). The same sliders can be dragged by their coloured bar
between the two handles to move both points at once.

### Output panel

![Output panel: one limit slider and one max slider per axis, plus the Master and max master sliders](docs/en/output-panel.png)

Every axis (stroke, surge, sway, twist, roll, pitch) is controlled by two sliders:

- an **axis limit** slider (two handles) that clamps the axis' travel. The limits are
  pushed straight to the device through `ayva.updateLimits()`.
- a **max `<axis>`** slider (0-100 %) that caps how much of its full range that axis is
  allowed to use during free play. Exactly like the original Max Amplitude, the center of
  the motion also drifts randomly from one stroke to the next, so free play keeps moving
  around instead of repeating the same window forever.

Each axis also carries two checkboxes, one in front of each of its sliders:

- the left one decides whether the **Master** slider drives that axis;
- the right one decides whether **max master** drives it.

An unchecked axis keeps its own values when a master slider moves. The two checkboxes on
the `Master` row tick or untick their whole column at once. Everything starts ticked and is
remembered between sessions.

Two master sliders push one value to every axis at once:

- **Master** applies the same min/max to the six axis limit sliders.
- **max master** applies the same value to the six max sliders.

The stroke axis keeps the historical `max-amplitude` name, so previously saved values and
scripts reading `parameters.maxAmplitude` keep working.

#### Auto stroke, auto surge, auto sway

Under the `stroke`, `surge` and `sway` rows, an automatic block makes the selected axis
window glide without changing its length. The three blocks work the same way and fold:
collapsed, a block takes one line with its name, checkbox and a summary (length,
barriers, BPM); expanded, it shows all options (barriers, auto BPM, shape, hint). The
open/collapsed state is remembered. The motion is a simple sine whose
**auto BPM** is independent from the BPM range in the Parameters panel. As with auto
stroke, the block only moves the axis window: the axis keeps following the played
stroke at the main BPM, inside the window (length = amplitude), while the window
glides between the barriers.
**Auto BPM** has two handles, a **low bound** and a **high bound** (from 1 to 120 BPM,
minimum gap 0.1 BPM): on each round trip, the speed is drawn between the two bounds
(equal or nearly equal, the speed stays fixed). The bar between the handles moves both
bounds together, like on the other sliders. Two barriers,
**low point** and **high point** (instead of "max stroke" on this row), bound the
window travel: it slows down at the barrier, then goes back.

The **shape** slider tunes the sine: to the left more **pointed** (more constant speed,
sharper turn), in the centre the plain sine, to the right more **rounded** (the window
slows down longer at the barriers). Everything is remembered. While "auto stroke" is on,
the `stroke` handles are driven automatically (the slider is locked, the Master slider
leaves stroke alone). Stroke voice commands still reshape the auto window: `plus large` /
`moins large` (`stroke wider` / `stroke narrower`) change its length inside the barriers,
while `higher` / `lower` do not apply and answer with a short hint. With extended commands
on, `auto stroke…` drives the block itself: `on` / `off`, `faster` / `slower` (shifts both auto BPM bounds),
`larger` / `smaller` and `higher` / `lower` (barrier slider), `rounder` / `pointier`
(shape slider); unchecked, manual stroke works as before. The same commands exist for
surge and sway: “auto surge on”, “auto sway faster”, “auto surge rounder”…
**Stop** pauses the wave where it is; **Play** resumes from the same point.

#### Twist BPM

Under the `twist` row of the Output panel, the **twist BPM** slider sets the twist speed
independently from the main BPM. It has two handles, a **low bound** and a **high bound**
(from 1 to 120 BPM, minimum gap 0.1 BPM): on each round trip, the speed is drawn between
the two bounds (equal or nearly equal, the speed stays fixed), and the bar between the
handles moves both bounds together. The twist keeps its range, phase and eccentricity
(default twist or a twisting stroke); a stroke without twist stays without twist. It
keeps its own speed through transitions and stroke changes, never following the main BPM.
The setting is remembered.

### Free play

- Random BPM range, switching either instantly or with continuous acceleration.
- Random pause intervals (up to 160 s) and durations, with a smooth deceleration/acceleration ramp on
  each side of every pause. During each pause, the window of the auto blocks (stroke, surge, sway)
  also holds still and resumes from the same point.
- Random pattern (from 0.5 s minimum) and transition durations.
- Optional default twist with its own range, phase and eccentricity.
- The built-in TempestStroke library, plus custom strokes and AyvaScript behaviors.
- Stroke categories (strokes, teases, grinds, short strokes, long strokes): a checkbox per
  family enables or disables all its strokes at once.
- An **Extra strokes** fold-out in the Strokes panel with extra moves grouped by theme:
  corkscrews, waves, floats, pendulums, curves, random and bounces.
- Manual mode: trigger any stroke directly from the Strokes panel.

![Strokes panel: one checkbox per family (Full stroke, Teases, Grinds, Short strokes, Medium long stroke) and the Extra strokes fold-out](docs/en/strokes.png)

### Voice commands

The Output panel has a **Voice** button that listens through the browser's Web Speech
API (Chrome and Edge), a language picker (Français, English, Español, 日本語, 中文) and a
**Voice commands** link that opens the full phrase list in a floating panel: drag its title
bar to move it and keep it open while the app runs behind it. Saying a phrase moves the two
handles of the stroke or twist limit slider, stopped as well as during playback.

![Voice bar (microphone, language picker, status) and the command list in five languages](docs/en/voice-commands.png)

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

**Extended commands (optional).** In the Voice Commands window, tick *Extended commands*
to drive the six output axes and auto stroke by name. Say the axis first, then the move:
`stroke wider`, `surge tighter`, `roll higher`, `pitch lower`, `twist faster` (BPM)… It
works in every language with the localized axis names (`course plus large`, `avance plus
serré`, `roulis plus haut`…). Auto stroke: `auto stroke on`, `auto stroke off`, `auto
stroke faster`, `auto stroke slower`, `auto stroke larger`, `auto stroke smaller`. Auto
surge and auto sway: `auto surge on`, `auto surge faster`, `auto sway on`, `auto sway
faster`, and the same barrier and shape commands. The
option is off by default and remembered in the browser; when it is off, the usual
commands work exactly as before. The **Extended** checkbox is also in the voice bar, with a
“?” bubble that explains it. Two ways to command an axis: say the axis and the move in
the same phrase (`roll higher`), or say the axis alone (`surge`) and wait until it is
selected, then say only the move (`tighter`). The selected axis stays active for
8 seconds after each move, so moves can be chained (`tighter`, then `higher`) without
repeating the axis. While waiting, a banner shows "Axis selected: … — say the move" and
the axis row is highlighted. A move said with no axis selected does nothing (the bar asks
for the axis first). The **Beeps**
option in the voice bar adds two different beeps: one for the selected axis, a higher one
for the applied move. “plus long” / “plus court” replace “plus large” / “plus serré”, and “plus à droite” / “plus à gauche” replace “plus haut” / “plus bas” on the sway axis. The prefix `master` (`all`, `tous`) moves the Master slider itself, in all the supported
languages: the axes ticked in front of the slider follow it and the others keep their
values; while an auto block (stroke, surge or sway) is on, its axis stays out, as with a drag.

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

Every recognized sentence is kept in a local voice log (the last 500, saved in the
browser) with the sentence, the alternatives heard, the matching command, the listening
language, the interface language and the Extended commands option. The **Voice log**
section of the Voice commands window counts them and offers **Copy report**, **Download**
and **Clear**. Nothing is sent anywhere.

### Gamepad

![Gamepad window: connected controller, stick assignment dropdowns and button hints](docs/en/gamepad.png)

Any controller exposed by the browser works (Xbox, PlayStation, Switch, generic USB or
Bluetooth pads). The left stick drives the stroke slider and the right stick the BPM range
by default; each stick can be reassigned to another slider in the Gamepad window opened
with the 🎮 button.

- Up/down: widen or narrow the range.
- Left/right: move both points of the slider together.
- Bottom face button (A / Cross / B): play / stop.
- Left face button (X / Square / Y): home.

The movement is smoothed and stays steady when the stick is held at full deflection.

When a controller is connected, a live drawing of it appears on the left of the screen, next
to the 3D model. The sticks and buttons light up as you move them.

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

The dev server listens on <http://localhost:8081>. On Windows, `launcher.bat` installs the
dependencies on first run, starts that server and opens it directly in Microsoft Edge.

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

### Windows app (exe)

`release/AyvaStrokerLite-v1.80.0.exe` is a single-file Windows launcher. It serves the bundled app
on `127.0.0.1` and opens it in a Microsoft Edge app window. Double-click it: no terminal and
no Node.js needed. It needs Microsoft Edge, the USB-SERIAL CH340 driver (to connect the SR6
or OSR2 over USB) and .NET Framework 4.x. At startup, if Microsoft Edge or the CH340
driver is missing, a window offers to download and install them automatically (Windows asks
for administrator permission). When everything is already installed, nothing is shown. The
"Ne plus me proposer au démarrage" (do not ask again) checkbox hides the window. Because it
runs in Edge, device connection, gamepad and voice commands work as in the browser.

The file is not code-signed, so Windows SmartScreen may show a warning on the first run:
click **More info**, then **Run anyway**. To rebuild it, run `npm run build`, then
`powershell -ExecutionPolicy Bypass -File launcher/build.ps1` (source:
`launcher/AyvaLauncher.cs`).

## Credits

Ayva Stroker Lite is created and maintained by
[ayvasoftware](https://github.com/ayvasoftware). All credit for the original app, the
Ayva.js library and the TempestStroke patterns goes to its authors.
