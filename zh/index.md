[WeftCut](#top) [Switch to English](https://weftcut.com/) [GitHub](https://github.com/WeftCut/WeftCut)

Agent原生的视频编辑器

# 通过*智能体*与*代码*完成剪辑

让 agent 穿梭于时间线，将剪辑、字幕和转场一一编织到位，而你始终掌握全局。

[下载](https://github.com/WeftCut/WeftCut/releases/latest)

**全部下载**

- [Windows](https://github.com/WeftCut/WeftCut/releases/latest/download/WeftCut-win-x64.exe) 64 位 Windows 10 或 11
- [macOS](https://github.com/WeftCut/WeftCut/releases/latest/download/WeftCut-mac-arm64.dmg) Apple Silicon Mac，macOS 13 及以上
- [Linux](https://github.com/WeftCut/WeftCut/releases/latest/download/WeftCut-linux-x86_64.AppImage) AppImage · x86\_64，glibc 2.28 及以上
- [Debian / Ubuntu](https://github.com/WeftCut/WeftCut/releases/latest/download/WeftCut-linux-amd64.deb) .deb · amd64 · Ubuntu 22.04 及以上
- [其他平台](https://github.com/WeftCut/WeftCut) 从源码构建 · Intel Mac、ARM Linux

所有链接均指向最新版本 · [历史版本、发布说明与校验值](https://github.com/WeftCut/WeftCut/releases)

[查看文档](https://github.com/WeftCut/WeftCut/tree/main/docs)

macOS · Windows · Linux — 免费开源 — 与你常用的 agent 协同工作

开场 一镜到底，全部由 agent 完成。

## 真实会话，*完整录屏。*

Agent 经 MCP 独立完成整段视频剪辑，全程无人干预；右侧同步逐行回放同一会话日志。

claude · weftcut 真实会话 · 已同步

真实会话 · 点击任意行跳转
轨迹：[agent-session.json](https://weftcut.com/assets/agent-session.json)

第 01 场 差别所在

## 原生设计，*面向智能体。*

通过标准 MCP，让你的 agent 直接参与时间线上的剪辑，每一项真实改动都即时可见。

- 接入

  在设置 → Agent 中复制设置提示，粘贴到 Claude、Codex、Cursor 或任意 MCP 客户端，它会自己完成连接。WeftCut 自带的 Skill harness 会约束 agent 的每一步操作。
- 洞察

  让 agent 先看、先听，再开始剪辑：识别镜头与停顿、转写语音、描述画面。可选择本地引擎，或配置云端服务。
- 工具

  剪辑所需的工具一应俱全：修剪、切分、转场、关键帧、特效、字幕、标记与撤销。

*告诉 agent 用自然语言描述剪辑需求*

- 「用批注指出停顿，让我先审阅，再决定怎么剪。」
- 「在每个镜头切换处把这条素材切开，标上场次。」
- 「把所有字幕的样式重做一遍——字再大一点，加柔和阴影。」

![agent 剪完一轮后的智能体视图：预览画面旁是变更面板，列出新增、删除和修改的片段，并提供全部批准与全部撤回](https://weftcut.com/assets/shots/agent-review.webp)

*智能体视图 — 看着它剪，审阅每次改动*

01

### 时间线差异

Agent 新增、删除、修改了什么，在时间线上一眼看清。看完结果，由你决定全部批准或撤回。

02

### 批注

Agent 把建议和疑问留在具体片段上。点击就能查看，一起决定怎么改；批注跟着内容移动，变化后提醒你重新审阅。

第 02 场 代码即动效

## 你的智能体会写代码。*有了 Motif，它也会写动效。*

从动态标题到 2D 绘制与 3D 场景，描述你的想法，agent 会把它变成可以打磨、复用的 Motif。

「让这幅画一笔一笔地画出来。」 真实导出

### 随时调整参数

使用agent编写时预留的参数，随时调整画面细节。

![WeftCut 的真实 Motif 参数面板，包含颜色选择器、细节模式下拉框、4.2 秒绘制时长和数值为 8 的描边粗细](https://weftcut.com/assets/shots/motif-portrait-controls.png)

01

### 描述

告诉 agent 你想要一个标题、一段插画动画、一个 3D 场景，或一个全新的设计。

02

### 预览

agent 会把想法做成 Motif，直接放到时间线上播放。

03

### 打磨

结合画面继续调整，做好的样式也能留到下一次剪辑复用。

第 03 场 属于人类

## 创作由你掌控。
*工具向智能体开放。*

你依然拥有专业桌面剪辑软件应有的精度与控制；agent 使用同一套工具，每一项改动也都会清楚呈现在时间线上。

*播放 · 拖动 · 编组 · 切刀 · 修剪 · 关键帧 · 特效 · CTRL-K → 导出*

![WeftCut 时间线特写：标记、字幕轨、Motif 标题、音乐波形、B 卷片段的胶片缩略图及其不透明度关键帧曲线](https://weftcut.com/assets/shots/timeline-closeup.webp)

### 你的故事，一眼看清

A/B 卷轨道带胶片缩略图与波形，修剪精确到帧，音视频联动，支持编组与嵌套合成。

![时间线内的曲线编辑器，关键帧由平滑的缓动曲线相连](https://weftcut.com/assets/shots/curve-editor.webp)

### 关键帧与曲线

通过贝塞尔曲线、运动路径和切线控制，塑造每一段运动。

![所选 B 卷片段的特效链上叠加了模糊与亮度](https://weftcut.com/assets/shots/effects.webp)

### 逐片段特效链

在预览画面旁叠加、排序并精调特效，含可实时取色的色度抠像。

![播放中的角色混音台：对白、音乐、音效实时电平，音乐 −6 dB，音效 −3 dB](https://weftcut.com/assets/shots/mixer.webp)

### 按角色混音

用实时电平表平衡对白、音乐、音效与配音，一步剪掉空白停顿。

![节目监视器上带样式的字幕，旁边的字幕面板逐条列出每一句](https://weftcut.com/assets/shots/captions.webp)

### 标题与字幕

转写语音，或导入 SRT、VTT、ASS，一步统一所有字幕样式。

![Ctrl-K 面板用一个词同时匹配命令、已导入素材、时间线上的片段和字幕](https://weftcut.com/assets/shots/search-palette.webp)

### 全局搜索

按下 Ctrl-K，搜索命令、素材、片段、字幕与标记，也支持拼音。

![导出对话框的视频设置：分辨率、帧率、编码引擎、编码格式、位深与码率控制](https://weftcut.com/assets/shots/export.webp)

### 专业导出

支持 H.264、HEVC、10 位 AV1、ProRes 与 DNxHR，可导出全片或指定范围。

尾声 所想即所得

## 从灵感到成片，*一气呵成。*

让创作意图真正落到时间线上，同时保留对每个细节的控制，把更多时间用来讲好故事。

- 节奏

  ### 让创意不断档

  把创作方向直接变成时间线上的改动，不再被重复操作拖住。
- 专注

  ### 把注意力留给故事

  让 agent 处理繁琐操作，你只需专注节奏、基调与情绪。
- 掌控

  ### 按你的方式收尾

  每项改动都清晰可见，也随时可以撤销，最终判断和调整始终由你完成。

让时间线跟上你的每一个想法。

[获取 WeftCut](https://github.com/WeftCut/WeftCut/releases/latest)

macOS · Windows · Linux

开源 · MIT

### 生而开放。

WeftCut 的开发全程公开，任何人都可免费使用、查看和扩展。你的剪辑工具，始终由你掌控。

[查看源码](https://github.com/WeftCut/WeftCut)

彩蛋 见微知著

## 常见问题

- ### WeftCut 免费吗？

  是的。WeftCut 免费使用，并基于 MIT 许可证开源；随附的 FFmpeg 遵循其自身的 LGPL/GPL 许可条款。
- ### 支持接入哪些 agent？

  任何支持 MCP 的客户端都可以，包括 Claude Desktop、Cursor、Codex，也包括你自己开发的客户端。在「设置 → Agent」中复制设置提示，粘贴给你的 agent，它会自己完成连接，与你协同剪辑。WeftCut 不内置 AI 模型，智能能力来自你接入的 agent。
- ### 不接 agent 也能用吗？

  能。WeftCut 本身就是一款完整的剪辑软件，提供时间线、关键帧、特效、字幕、Motif、音频混音，并支持 10 位 AV1、ProRes 等格式导出。
- ### AI 在哪里运行？

  剪辑智能来自你接入的 agent。WeftCut 不附带模型权重。可选的语音与视觉工具使用你下载的本地引擎，或你配置的云端服务。
- ### 支持哪些平台？

  支持 macOS、Windows 和 Linux，所有平台均提供一致的功能。现成的安装包要求 Windows 10 或 11（x64）、Apple Silicon 上的 macOS 13 及以上，或 glibc 2.28 及以上的 x86\_64 Linux，例如 Ubuntu 22.04 及更新版本。其他平台可自行从源码构建。

1. [00 开场](#top)
2. [01 实录](#demo)
3. [02 Agent原生](#agent)
4. [03 Motif](#motifs)
5. [04 编辑器](#editor)
6. [05 终章](#oss)
7. [06 彩蛋](#faq)

[WeftCut](#top)

应用基于 MIT 许可证发布。随附 FFmpeg（LGPL 解码库 / GPL 命令行组件）。

[MCP](https://weftcut.com/zh/mcp/) [AI 剪辑](https://weftcut.com/zh/ai-video-editor/) [Motif](https://weftcut.com/zh/motifs/) [GitHub](https://github.com/WeftCut/WeftCut) [文档](https://github.com/WeftCut/WeftCut/tree/main/docs) [agent 会话](https://weftcut.com/assets/agent-session.json) [English](https://weftcut.com/)

© 2026 WeftCut 贡献者
