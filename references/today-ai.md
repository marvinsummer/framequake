# Today AI · 把今天，留给你。

[观看 60 秒独立样片](https://github.com/marvinsummer/framequake/releases/tag/v1.0.0) · 3840 × 2160 · 60 fps · 3,600 帧

母亲来上海的航班提前了。女儿能否赶上接机，带她去窗边看日落？以这个问题串起记忆、预约、工作简报和航班追踪。两个圆点从时钟贯穿到品牌落版。

| 时间 | 画面与动作 | 剪辑和声音 |
| --- | --- | --- |
| 00:00–00:12 | 表盘、品牌、登机牌、晨间简报。手机接住追踪航班的请求。 | 机械声先行。时间数字稳定，刻度和高光旋转。 |
| 00:12–00:17.5 | 照片沿空间轨道掠过，停在上个月的对话。 | 按深度排序，背景释放焦点，让观众读完妈妈的心愿。 |
| 00:17.5–00:23.5 | 语音波形、电话拨出、确认窗边座位。 | 键音对应拨号，确认声对应结果。 |
| 00:23.5–00:32.5 | 笔记本展开，文件汇聚成一份评审简报。 | 把资料层、窗口和镜头分开驱动。 |
| 00:32.5–00:46.5 | 机场翻牌、客机网格、地球、提前 42 分钟的提醒，再穿过光轨。 | 翻牌逐位错开。航班变化后留出阅读时间，光轨从冷蓝转为暖金。 |
| 00:46.5–01:00 | 黄浦江、母女合影、明信片、品牌。 | 日落接住光轨的亮部，快门把动作收进照片。 |

## 在新项目复用

`--cinematic` 提供 18.5 秒、六镜、1080p60 的技术练习，采用合成节拍。完整样片另有定制分镜、人物素材、三维客机、品牌界面与独立编曲。仓库只随附练习需要的代码。可在 `assets/cinematic.json` 查看配置，改稿时修改生成目录的 `project.json`。

- `dial` 将表盘旋转与时间文字分离。标题用短数字，副标题给地点或日期。
- `signal` 在右侧绘制声波和光环。波形是程序动画，若要跟随人声可从音轨提取响度包络，按输出帧插值。
- `screen` 可将示例任务换成截图或自绘控件。长列表分镜展示。
- `warp` 的加速由局部时间控制。最后一束暖光与 `dusk` 的开场颜色一致，调整转场时一起抽帧。
- `dusk` 用程序生成天空、楼群与水面反射。末镜 `outro` 读取品牌和行动文案。

## Credits

This is an independent concept film. The story, reservation, flight information and some interface states are illustrative. The reunion portrait was AI-generated.

- Brand artwork, product imagery and UI references come from [Today AI](https://todayai.cn/) and its [Xiaohongshu account](https://www.xiaohongshu.com/user/profile/6a83d7c60000000013033402). Land data comes from [Natural Earth](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson).
- Original score *Window · 17:30*. Piano samples from [Salamander Grand Piano](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, via [Tone.js](https://github.com/Tonejs/audio/tree/master/salamander), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). The samples were trimmed, repitched, filtered, reverberated and mixed with synthesizers and sound effects.
- The MIT license covers the software and documentation. The showcase video, music, photographs and brand identifiers are outside that grant. Third-party material retains its respective rights and licenses.
