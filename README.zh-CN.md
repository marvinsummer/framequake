![Framequake — Product films, directed in code.](docs/framequake.svg)

[English](README.md)　/　**简体中文**　　[安装](#中文上手) · [镜头库](#镜头库) · [逐帧对照](#逐帧对照) · [下载 Skill](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip)

**把产品截图和一句创意交给 Codex，拿到一支宣传片和可以继续改的工程。** Framequake 用 JavaScript 编排镜头，在 Mac 上用 Apple Metal 渲染。改一句文案、换一张截图，其他镜头的节奏照旧。

## Today AI · 把今天，留给你。

https://github.com/user-attachments/assets/b2170629-fe5c-42d1-b781-442035c22811

**60 秒**　·　[4K / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-4K60.mp4)　·　[1080p / 60 fps](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/Today-AI-1080p60.mp4)　·　[镜头拆解与署名](references/today-ai.md)

妈妈的航班提前了 42 分钟。April 还能接到她，一起坐在窗边看日落吗？从 **00:32** 开始，看翻牌时钟怎样切到航线，光轨的最后一束暖光又怎样落到江面上。

这是独立创作的概念片。完整版包含定制镜头、品牌素材和独立配乐，发布了成片。安装包附带一支 **18.5 秒的六镜练习**，可以直接渲染表盘、声波、光轨和日落。

## 中文上手

准备一台支持 Metal 的 Mac、Xcode 命令行工具、Node.js 22、Python 3 和 [uv](https://github.com/astral-sh/uv)。已在 Apple Silicon 上实测。首次渲染会联网下载 Python 3.13、FFmpeg 等依赖，渲染在本机完成。

在终端运行下面的命令，或解压 [安装包](https://github.com/marvinsummer/framequake/releases/download/v1.0.0/framequake-v1.0.0.zip)，把其中的 `framequake` 文件夹放进 `~/.codex/skills/`。

```bash
git clone https://github.com/marvinsummer/framequake.git "${CODEX_HOME:-$HOME/.codex}/skills/framequake"
```

新开一个 Codex 会话，放好截图，复制这段提示词试一试。

```text
$framequake 用 ./media 里的日历截图做一支 30 秒横版宣传片。
先让两场会议在同一时段撞车，再演示一键改期。
最后停在空出来的下午，留两秒给品牌。
先出分镜预览，再交付 1080p 成片和可编辑的工程包。
```

<details>
<summary><strong>手头没有素材？直接渲染六镜练习</strong></summary>

在工作目录下运行，确保 `Launch` 这个目录名还没用过。用默认安装路径解压的用户也可以运行。

```bash
SK="${CODEX_HOME:-$HOME/.codex}/skills/framequake"
python3 "$SK/scripts/new.py" ./Launch --cinematic
cd Launch
bash render.command preview
open output/preview.mp4
```

预览输出为 960 × 540。运行 `bash render.command render` 得到这套练习的 1080p60 成片。想做 4K60，把 `project.json` 的 `width` 设为 `3840`，`fps` 设为 `60` 后重新渲染。

</details>

## 镜头库

九段动图截自[通用模板](assets/studio/project.json)和[六镜练习](assets/cinematic.json)的实际渲染。点击镜头查看源码，或把英文名写进提示词。

<table>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L72"><img src="docs/shots/dial.webp" width="100%" alt="表盘"><br><code>dial</code></a> · 表盘</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L81"><img src="docs/shots/signal.webp" width="100%" alt="声波"><br><code>signal</code></a> · 声波</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L145"><img src="docs/shots/screen.webp" width="100%" alt="应用界面"><br><code>screen</code></a> · 应用界面</td>
</tr>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L118"><img src="docs/shots/intro.webp" width="100%" alt="开场"><br><code>intro</code></a> · 开场</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L128"><img src="docs/shots/stack.webp" width="100%" alt="卡片堆叠"><br><code>stack</code></a> · 卡片堆叠</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L171"><img src="docs/shots/confirm.webp" width="100%" alt="操作确认"><br><code>confirm</code></a> · 操作确认</td>
</tr>
<tr>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L96"><img src="docs/shots/warp.webp" width="100%" alt="光轨穿梭"><br><code>warp</code></a> · 光轨穿梭</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L108"><img src="docs/shots/dusk.webp" width="100%" alt="江面日落"><br><code>dusk</code></a> · 江面日落</td>
<td width="33%" align="center"><a href="assets/studio/src/film.js#L182"><img src="docs/shots/outro.webp" width="100%" alt="品牌落版"><br><code>outro</code></a> · 品牌落版</td>
</tr>
</table>

```text
$framequake 做一支 12 秒的语音助手短片。用 dial 开场 2 秒，
signal 展示请求 4 秒，screen 展示执行结果 4 秒，outro 落版 2 秒。
品牌色用 #77CFFF，配音轨用 ./media/score.wav。
```

## 逐帧对照

同一个镜头，两版文案。左边是练习原稿，右边只改了 `signal` 的两行字。两侧停在第 4.50 秒，可以直接检查换语言后有没有挤到声波。

![逐帧对照播放器，左侧中文原稿，右侧英文改稿](docs/compare.png)

<details>
<summary><strong>在本地复现这次改稿</strong></summary>

先按上面的步骤生成六镜预览。在 `Launch` 内运行以下命令，它会备份预览、改写练习项目的 `project.json` 并导出新片。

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

打开对照页后，按空格播放或暂停，按左右方向键逐帧查看。选「滑动对照」可拖动分界线。用自己的参考片时，先按[参考片指南](references/reference.md)对齐片长和切点。

</details>

## 交付文件

| 需要什么 | 在生成的项目目录内运行 | 打开 |
| --- | --- | --- |
| 看分镜和转场 | `bash render.command preview` | `output/preview.mp4`、`output/preview.jpg` |
| 检查指定时刻 | `bash render.command stills --times 4.5,8.95,9.05` | `output/still-000.png` 等 |
| 成片与完整解码检查 | `bash render.command render` | `output/film.mp4`、`output/film.jpg` |
| 打包工程、素材和成片 | `bash render.command pack` | `output/studio.zip` |

打包会包含 `media/` 里的素材，分享前先检查内容。可在 `project.json` 调整文字、配色、音轨与时间，在 `src/film.js` 改运镜，在 `src/pods.metal` 改光照和材质。模板默认横版 16:9，改竖版还需要调整构图与投影。

[Skill 指令](SKILL.md) · [制作指南与独立研究模式](references/production.md) · [参考片拆解](references/reference.md) · [发布版本](https://github.com/marvinsummer/framequake/releases)

## 授权和署名

代码与文档采用 [MIT](LICENSE) 许可。展示片、音乐及第三方品牌素材保留各自权属。Today AI 示例中的故事、航班和预订信息为虚构，部分界面经过重绘，母女照片由 AI 生成。[完整素材与音乐署名](references/today-ai.md#credits)。可选的 `--study` 是对 Jaime Nistal 的 Grok Bot × Tuyo Pods 作品所做的独立动效研究。本项目未经相关品牌委托或背书。
