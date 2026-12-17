![Framequake — Product films, directed in code.](docs/framequake.svg)

<a name="中文上手"></a>
**English**　/　[简体中文](README.zh-CN.md)　　[Install](#quick-start) · [Shot gallery](#shot-gallery) · [Compare cuts](#compare-cuts) · [Download skill](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip)

**Give Codex a brief and screenshots. Get a product film and the code behind every shot.** Framequake animates your UI in JavaScript and renders locally on your Mac with Apple Metal. Change a line of copy or swap a screen while keeping the timing intact.

## Today AI · 把今天，留给你。

https://github.com/user-attachments/assets/b2170629-fe5c-42d1-b781-442035c22811

**60 seconds**　·　[4K / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-4K60.mp4)　·　[1080p / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-1080p60.mp4)　·　[Shot breakdown & credits](references/today-ai.md)

A flight lands 42 minutes early. Can April still get her mother to a window table by sunset? At **00:32**, watch the airport clock give way to the flight path, then follow the light trail into the evening sky.

This independent concept film uses custom shots, brand assets and an original score. The downloads above are finished films. The skill includes a separate **18.5-second, six-shot study** you can render locally with the same clock, waveform, tunnel and sunset shaders.

## Quick start

Use a Metal-capable Mac with Xcode Command Line Tools, Node.js 22, Python 3 and [uv](https://github.com/astral-sh/uv). Tested on Apple Silicon. The first render downloads Python 3.13, FFmpeg and the other project dependencies.

Run this in your terminal or unpack the [skill ZIP](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip) and place its `framequake` folder in `~/.codex/skills/`.

```bash
git clone https://github.com/marvinsummer/framequake.git "${CODEX_HOME:-$HOME/.codex}/skills/framequake"
```

Start a new Codex session and try this with your own screenshots.

```text
$framequake Make a 30-second launch film using the calendar screens in ./media.
Open on two meetings booked at the same time. Show the one-tap fix.
End on the free afternoon. Hold the logo for two seconds.
Show me a preview, then deliver a 1080p MP4 and the editable project ZIP.
```

<details>
<summary><strong>No footage yet? Render the six-shot study</strong></summary>

Run this outside the skill directory. Pick a fresh folder name if `Launch` already exists.

```bash
SK="${CODEX_HOME:-$HOME/.codex}/skills/framequake"
python3 "$SK/scripts/new.py" ./Launch --cinematic
cd Launch
bash render.command preview
open output/preview.mp4
```

The preview is 960 × 540. Run `bash render.command render` for the study’s 1080p60 master. For 4K60, set `width` to `3840` and `fps` to `60` in `project.json` before rendering.

</details>

## Shot gallery

These nine loops come from the [product template](assets/studio/project.json) and the [cinematic study](assets/cinematic.json). Click a shot for its JavaScript or use its name in your prompt.

<table>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L72"><img src="docs/shots/dial.webp" width="100%" alt="Clock"><br><code>dial</code></a> · Clock</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L81"><img src="docs/shots/signal.webp" width="100%" alt="Voice"><br><code>signal</code></a> · Voice</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L145"><img src="docs/shots/screen.webp" width="100%" alt="App window"><br><code>screen</code></a> · App window</td>
</tr>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L118"><img src="docs/shots/intro.webp" width="100%" alt="Opening"><br><code>intro</code></a> · Opening</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L128"><img src="docs/shots/stack.webp" width="100%" alt="Card stack"><br><code>stack</code></a> · Card stack</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L171"><img src="docs/shots/confirm.webp" width="100%" alt="Confirmation"><br><code>confirm</code></a> · Confirmation</td>
</tr>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L96"><img src="docs/shots/warp.webp" width="100%" alt="Light tunnel"><br><code>warp</code></a> · Light tunnel</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L108"><img src="docs/shots/dusk.webp" width="100%" alt="Sunset"><br><code>dusk</code></a> · Sunset</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L182"><img src="docs/shots/outro.webp" width="100%" alt="End card"><br><code>outro</code></a> · End card</td>
</tr>
</table>

```text
$framequake Cut a 12-second spot for a voice assistant.
Use dial for 2s, signal for the 4s request, screen for the 4s result,
then outro for 2s. Set the accent to #77CFFF and use ./media/score.wav.
```

## Compare cuts

Same motion, different copy. At **4.50 seconds**, the original Chinese preview is on the left. The new render on the right changes two lines in `signal`. Check how much room the English title leaves for the waveform.

![Framequake comparison player showing the same frame with Chinese and English copy](docs/compare.png)

<details>
<summary><strong>Reproduce this edit and open the comparison player</strong></summary>

First render the study preview above. Inside `Launch`, these commands save a reference copy, update the study’s `project.json` and render a new cut.

```bash
cp output/preview.mp4 reference/first-cut.mp4
node <<'NODE'
const fs = require('node:fs')
const film = JSON.parse(fs.readFileSync('project.json', 'utf8'))
const shot = film.shots.find(s => s.scene === 'signal')
shot.title = 'A table for two'
shot.detail = 'By the window, please.'
fs.writeFileSync('project.json', JSON.stringify(film, null, 2) + '\n')
NODE
bash render.command render
bash render.command compare --reference reference/first-cut.mp4
open compare.html
```

Use Space to play or pause and the arrow keys to step through frames. Choose the middle tab for a draggable wipe. For an external reference, [align its timing](references/reference.md) before comparing.

</details>

## What you get

| Task | Run inside the project | Output |
| --- | --- | --- |
| Review a rough cut | `bash render.command preview` | `output/preview.mp4` and a contact sheet |
| Inspect a cut | `bash render.command stills --times 4.5,8.95,9.05` | Numbered PNGs in `output/` |
| Render and verify the full video | `bash render.command render` | `output/film.mp4` and `output/film.jpg` |
| Bundle source, assets and master | `bash render.command pack` | `output/studio.zip` |

Review `media/` before sharing the archive. Edit timing, text, colors and audio in `project.json`, choreography in `src/film.js` and lighting in `src/pods.metal`. The templates use 16:9. Portrait layouts need changes to composition and projection.

[Skill instructions](SKILL.md) · [Production & study mode (中文)](references/production.md) · [Reference workflow (中文)](references/reference.md) · [Releases](https://github.com/marvinsummer/framequake/releases)

## License & credits

[MIT](LICENSE) covers the software and documentation. The films, music and third-party brand assets retain their respective rights. The Today AI story is fictional, some UI was redrawn and the reunion portrait was AI-generated. [Full credits](references/today-ai.md#credits). The optional `--study` mode independently reconstructs motion from Jaime Nistal’s Grok Bot × Tuyo Pods piece. Neither brand sponsors this project.
