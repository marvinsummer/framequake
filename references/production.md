# 工程与镜头

## 运行边界

使用 macOS、可用的 Metal 设备、Xcode 命令行开发工具、Node.js 和 uv。render.command 在项目 work 目录准备 Python 3.13 和依赖，默认使用系统字体。命令中的路径相对于生成项目。项目可离开技能目录独立运行。

| 命令 | 输出或用途 |
| --- | --- |
| bash render.command stills --times 0.4,1.9,4.2 | 输出时间轴上的秒数，生成 output/still-000.png 等和 stills.json。不指定时间则取每镜中点 |
| bash render.command preview | 最宽 960，2 次曝光采样，输出 preview.mp4 和预览总览图 |
| bash render.command render | output/film.mp4、film.jpg，先验证新视频再替换旧成片 |
| bash render.command check | 单独复核成片帧数、尺寸、音轨和完整解码 |
| bash render.command pack | output/studio.zip，含工程、media 文件夹、成片和总览图。参考源和 work 缓存不进入包 |
| bash render.command pack --include-reference | 另带已生成的对照页、对齐的静音参考和对比视频，适合交付本地研究对照 |

## 新产品配置

先读生成的 project.json。将 logo、截图、音频放在项目的 media 下并用相对路径，归档前移除未使用或不宜交付的素材。重点字段如下。

- brand 为品牌名，logo 为透明图片路径，可留空。accent 用六位十六进制。替换首尾标题与中间卖点，避免模板示例文案残留。
- shots 依次播放，seconds 为本镜秒数。片长等于各段之和，按 fps 取整。常用 24、30 或 60 fps。width 为 32 的倍数。samples 控制每帧的曝光采样，试片 2，成片默认 6。大幅高速转动时可缩短 play.js 中的采样时窗。
- audio 可用 synth（默认，本地合成节拍，bpm 控制速度）、mute（移除音轨），或 media 下的音频文件。外部音频从零点开始，长音轨裁掉尾部，短音轨补静音。需要卡点或多轨混音时先裁好音频并复核结尾。
- 所有镜头可用 title 和 detail。intro 提出产品主张，stack 用 items 排列卡片，screen 读取 image 截图或 items 列表，confirm 展示结果，outro 落品牌和行动文案。常用 2 到 4 个列表项。可重复、重排、删减或写全新的场景。截图自动保持比例，控件动画要拆出独立层。

## 电影感练习

新建时用 `--cinematic` 载入 18.5 秒练习。见 [Today AI 镜头笔记](today-ai.md)。可在普通项目中混用 dial、signal、warp、dusk。材质编号 11 到 21 依次为天空、珍珠、表盘、圆角照片、玻璃面板、地球、江面日落、光轨、窗影、声波光环、屏幕渐变。地球需要自备等距柱状投影的黑海白陆遮罩，并传入对应图集坐标。

## 编写自定义镜头

在 src/film.js 的 scene(i,s,t) 中新增 case 并在 shots 指定 scene。t 是 0 到 1 的单镜进度，f 是 60 Hz 的浮点曝光时刻，tick 是当前输出帧对应的稳定时刻，倒计时和金额使用 tick 避免重影。先画背景，再按由远到近的顺序绘制。坐标原点左上，舞台为 640 × 360，角度单位弧度。

- group(x,y,z,scale,rz,ry,rx,fn) 支持层级位姿和透视；at(x,y,scale,angle,fn) 用于局部二维运动。顶点由 point 变换。没有深度缓冲，交错的立体片需按深度排序。
- fit(id('title'),x,y,maxWidth,maxHeight,color,align) 等比适配图集文字。align 为 0 居中、1 从左端绘制。fit(id('image'),...) 放本镜图片。可以在 src/art.py 以 add 或 source 注册新字段。中英文分别使用系统黑体和 SF。检查生僻字、特殊符号；必要时用合适的字体或独立纹理。
- draw 的类型 0 到 10 依次为圆角面、纹理、径向光、球体、虹彩膜、渐变、点阵、金属弧管、黑玻璃、隧道环、线辉光。修改 src/pods.metal 的 shade 扩展材质。每个实例共 36 个 float，JS、render.mm 和 Metal 的 Q 结构必须保持一致。
- 画幅改变要同步调整 src/studio.py 的原始帧尺寸、检查与比较，src/play.js 的帧头，pods.metal 的投影中心和缩放，player.html 的宽高比，再改镜头布局。直接拉伸会改变球形和字体。没有完成适配时要明确说明。
- 多个镜头时先定关键姿态，再加进出场、惯性、遮挡和灯光。快速转场抽查前后 2 到 3 帧，保证同一对象的方向连续，避免硬切时曝光混合。对新产品检查价格、统计、按钮文案是否来自用户资料。

## Grok Pods 案例模式

使用 `python3 "$SK/scripts/new.py" "./动效案例" --study`。既有案例片长与源帧映射在 src/play.js，project.json 的 shots 只用于章节标记和检查。不要只改 seconds 来变速。src/type.json 修改少量标题和字重；其余文本、卡面与界面在 src/art.py，图像尺寸和位置在 src/film.js。此案例文字使用 SF，改中文需同时加入系统中文字体分支，可参照默认模板的 art.py。

| 输出秒数 | 函数 | 动效 |
| --- | --- | --- |
| 0–3.83 | intro、pods | 镜面小球、卡组、手机 |
| 3.83–9.17 | ask、market、pay | 搜索、凤凰卡竞价、支付 |
| 9.17–14.67 | terminal、news | 行情、快讯 |
| 14.67–19.57 | messages、bouquet | 消息、玫瑰、爱心 |
| 19.57–23.10 | freelance、origami | 网页、折扇、到账 |
| 23.10–26.80 | spending、shoe、lock | 预算、碰撞、锁 |
| 26.80–32.20 | parabolic、tunnel、titles | 曲线、隧道、落版 |

独立重建案例参考 Jaime Nistal 的 Grok Bot × Tuyo Pods。原项目未公开的源码不在这里。此案例用原创 Phoenix 卡面，示意行情、材质和运动曲线均有差异。
