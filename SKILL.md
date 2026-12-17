---
name: framequake
description: Create editable product launch films, app demos and UI motion graphics using JavaScript and Apple Metal. Use for 产品宣传片、UI 动效、参考片拆解、分镜重建、逐帧对照 and revisions of existing Framequake projects. The renderer targets macOS.
---

# Framequake

Turn the brief into a playable film and an editable project. Match the user's language and requested scope. If asked only for a storyboard or analysis, stop there. Resolve `$SK` to the directory containing this file. Run project commands from the **generated** directory.

## Choose a starting point

- **New product** — Run `python3 "$SK/scripts/new.py" "./Launch" --brand "Product"` in the user's workspace. Use a fresh directory outside the skill. Replace the starter copy, visual motifs and scene order with the product's own interaction and result.
- **Cinematic sequence** — Add `--cinematic` for a six-shot lighting study. Read [Today AI shot notes](references/today-ai.md) for the clock, voice, transition and sunset techniques. This starter runs locally without the brand files.
- **Reference film** — Read [Reference analysis](references/reference.md). Pass a local clip with `--reference "/path/to/clip.mp4"`. For an independent soundtrack add `--audio "/path/to/music.m4a"`. Use `--study` alone in place of a brand or cinematic preset for the separate 32.2 s Grok Pods timing study.
- **Revision** — Inspect the project's own config, renderer and shot code. Keep previous exports available. Edit in place without copying a new template over the project.

## Direct the film

1. Anchor the timeline to an observable result. Map the viewer's question, the action in the UI and the consequence to specific shots. Check product names, numbers and claims against supplied evidence. Mark dramatized scenarios as illustrative.
2. Use [Production guide](references/production.md) for settings, shot functions and material IDs. For local rendering check macOS, Metal, Xcode Command Line Tools, Node.js and uv. Default to 16:9. Changing aspect ratio needs new layouts and projection math.
3. Set durations, copy, assets and sound in `project.json`. Build custom choreography in `src/film.js`, textures in `src/art.py` and shaders in `src/pods.metal`. Animate independent layers, perspective and light. Match cuts to the score. Keep text stable during motion blur.
4. Run `bash render.command stills` and `bash render.command preview`. Inspect the contact sheet, transitions, reading time, clipping, glyphs and audio. Sample moments on both sides of fast cuts with `stills --times`. Fix visible problems before final export.
5. Run `bash render.command render`. Check the decoded frame count, frame rate, dimensions and audio, then inspect `output/film.jpg` and representative frames. Use `compare` for aligned references when requested. Review `media/` before `bash render.command pack` since its files go into the archive.

Deliver links to `output/film.mp4`, `output/studio.zip` and requested comparisons. Credit sources, disclose illustrative UI and describe material differences from the reference. Rebuild affected outputs after revisions.
