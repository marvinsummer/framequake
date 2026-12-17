# Framequake

**A Codex skill for cinematic product films.** Script each shot in JavaScript, render it on Apple Metal, and keep the project editable.

用代码做产品宣传片。从一句产品描述到分镜、动效、声音和 MP4，交付的工程可以逐镜修改、重新渲染。

[**Download skill**](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip)　/　[Quick start](#quick-start)　/　[中文上手](#中文上手)　/　[Shot breakdown · 镜头拆解](references/today-ai.md)

## Today AI · 把今天，留给你。

https://github.com/user-attachments/assets/b2170629-fe5c-42d1-b781-442035c22811

**60 seconds**　·　[4K / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-4K60.mp4)　·　[1080p / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-1080p60.mp4)　·　[Watch online](https://github.com/user-attachments/assets/b2170629-fe5c-42d1-b781-442035c22811)

A flight lands 42 minutes early. Can April still get her mother to a window table by sunset? Follow the two dots in the Today wordmark from the opening clock to the last postcard. Headphones recommended.

这支独立概念片用 20 个定制镜头讲述母女相聚的一天。建议从 **00:32** 留意机场翻牌如何切入三维航线，再看光轨如何变成黄浦江的日落。[素材和音乐署名](references/today-ai.md#credits)

## Quick start

Use a **Metal-capable Mac** with Xcode Command Line Tools, Node.js 22, Python 3 and [uv](https://github.com/astral-sh/uv). Tested on Apple Silicon. The first render downloads an isolated Python 3.13 environment and pinned dependencies, including FFmpeg, into the project's `work/` directory.

Install the skill in your Codex skills directory. Start a new session to use `$framequake`.

```bash
git clone https://github.com/marvinsummer/framequake.git "${CODEX_HOME:-$HOME/.codex}/skills/framequake"
```

> $framequake Make a 30-second launch film for my calendar app. Use the screens in ./media. Show a scheduling conflict, the one-tap fix, and an afternoon freed up. Deliver a 1080p video and editable project.

To run the renderer on its own, use a fresh project directory outside the skill.

```bash
SK="${CODEX_HOME:-$HOME/.codex}/skills/framequake"
python3 "$SK/scripts/new.py" ./Launch --cinematic --brand "ACME"
cd Launch
bash render.command preview
open output/preview.mp4
```

The included **18.5-second lighting study** renders six shots without brand assets. It shares shaders and motion techniques with the 60-second showcase. The full film uses custom shots, third-party artwork and a separate score. Its finished videos are hosted in [Releases](https://github.com/marvinsummer/framequake/releases/tag/v1.0.0).

## 中文上手

在支持 Metal 的 Mac 上准备 Xcode 命令行工具、Node.js 22、Python 3 和 uv。运行上方安装命令，或解压 [Skill 安装包](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip)，将其中的 `framequake` 文件夹放到 `~/.codex/skills/`。新开会话后可参考下面的提示词。

> $framequake 用我提供的产品截图做一支 30 秒发布片。先展示一次日程冲突，再演示一键改期。前半段用冷色和近景，最后切到空出来的下午。输出 1080p 成片和可修改工程。

**选择起点**　`--cinematic` 生成六镜练习。省略它可用五镜通用模板。已有素材可加 `--reference "/path/to/clip.mp4"` 或 `--audio "/path/to/music.m4a"`。另有独立的 `--study` 动效研究模式，见[工程指南](references/production.md)。

| Task · 操作 | From the project directory · 在生成的目录内执行 |
| --- | --- |
| 选择镜头、节奏和文案 | `project.json` |
| 调整运动、图集、材质 | `src/film.js` · `src/art.py` · `src/pods.metal` |
| 抽查切点前后 | `bash render.command stills --times 8.95,9.05,12.45,12.55` |
| 低分辨率预览 | `bash render.command preview` |
| 成片、总览图、解码检查 | `bash render.command render` → `output/film.mp4` |
| 拆解和逐帧对照 | 有本地参考时依次运行 `bash render.command inspect` 和 `bash render.command compare`，打开 `compare.html` |
| 打包交付 | `bash render.command pack` → `output/studio.zip` |

项目默认横版 16:9。制作 4K60 时将 `width` 改为 `3840`、`fps` 改为 `60`。打包会包含 `media/`，请先移除无关或不适合分享的文件。

[Skill instructions](SKILL.md) · [Production guide](references/production.md) · [Reference workflow](references/reference.md)

## License & credits

[MIT](LICENSE) for the software and documentation. Demo films, music and third-party brand assets are outside that grant. The Today AI film is an independent concept with fictional events, redrawn UI and an AI-generated portrait. [Full credits](references/today-ai.md#credits). The optional Grok Pods study independently reconstructs motion from Jaime Nistal’s Grok Bot × Tuyo Pods piece. Neither brand sponsors this project.
