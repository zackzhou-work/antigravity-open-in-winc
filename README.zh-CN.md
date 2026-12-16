# Open in Winc

[English](./README.md) | 简体中文

一个面向 macOS 的 Google Antigravity Desktop 插件，支持在右侧辅助栏一键用 [Winc](https://winc.si) 打开当前项目，或在对话中通过 `/winc` 打开目录与指定文件行号。

<p align="center">
  <img src="./assets/preview-zh.png" alt="Open in Winc 右侧辅助栏预览" width="580" />
</p>

## 功能特性

- **右侧辅助栏启动器（`Winc`）**：纯本地 Sidecar 驱动，不经过模型、不消耗 token（入口：`⋮ → Plugins → Winc` 或右侧栏 `+ → Winc`）。
  - **双模块清晰分区**：上方固定显示「当前会话项目」（未绑定时明确提示空状态），下方独立展示「最近打开」的历史项目。
  - **自动打开**：顶部提供「自动打开」开关；在单项目会话中打开面板时可直接自动拉起 Winc。
  - **常驻快捷按钮 + 即时 Hover 提示**：支持一键打开、新实例打开（`-n`）、添加到当前窗口（`-a`）以及复制绝对路径。
  - **原生视觉与双语自适应**：自动跟随 Antigravity Desktop 亮/暗主题，并根据系统语言自动切换简体中文 / 英文界面。
- **`/winc` 对话指令**：在聊天框输入 `/winc` 打开当前项目，或 `/winc src/app.ts:42` 精准跳转到对应文件与行号。

## 环境要求

- macOS
- [Antigravity Desktop](https://antigravity.google)
- 已安装 [Winc](https://winc.si)（支持 `/Applications/winc.app`、`~/Applications/winc.app`、`PATH` 中的 `winc`，或通过 `WINC_BIN` 指定路径）

## 安装方式

### 方式一：通过 Antigravity CLI 一键安装（推荐）

```bash
agy plugin install https://github.com/zackzhou-work/antigravity-open-in-winc
```

### 方式二：手动 `git clone`

如果未安装 `agy` CLI，或习惯直接通过 `git pull` 更新：

```bash
git clone https://github.com/zackzhou-work/antigravity-open-in-winc.git ~/.gemini/config/plugins/open-in-winc
```

### 启用插件

在 Antigravity Desktop 中打开 **Plugins → Installed**，找到 **Open in Winc** 并启用。
> 若新建插件目录尚未被桌面端缓存扫描到，刷新插件页或重启一次 Antigravity Desktop 即可看到。

## 使用说明

### 右侧辅助栏（`Winc`）

从会话右上角菜单（`⋮ → Plugins → Winc`）或右侧辅助栏 `+` 菜单打开 **Winc** 面板。

| 按钮 / 操作 | 对应 CLI | 行为说明 |
| --- | --- | --- |
| **打开**（或点击整行） | `winc <路径>` | 交给正在运行的同一个 Winc 进程打开（Dock 栏保持单个图标）。 |
| **新实例打开** | `winc -n <路径>` | 启动独立 Winc 进程（macOS Dock 栏会多出一个 Winc 图标）。 |
| **添加到当前窗口** | `winc -a <路径>` | 将目录添加到当前 Winc 窗口的工作区中（适合多仓库并行查看）。 |
| **复制路径** | — | 复制项目绝对路径到剪贴板。 |
| **自动打开** 开关 | — | 开启后，在绑定了单个项目的会话中打开面板即自动拉起 Winc。 |

### 对话指令（`/winc`）

- `/winc` — 在 Winc 中打开当前工作区根目录。
- `/winc src/main.ts:42` — 打开指定文件并跳到第 42 行（同时支持 `file:line:col` 与 `file:start-end`）。
- `/winc -a` — 将当前工作区添加到已有 Winc 窗口。
- `/winc -n` — 以独立进程打开。

## 自定义 Winc 路径

如果 Winc 安装在非默认位置，可在启动 Antigravity Desktop 前设置环境变量 `WINC_BIN` 指向 `winc` 可执行文件绝对路径。

## 目录结构

```text
.
├── plugin.json                        # 插件清单
├── assets/logo.svg                    # 插件图标
├── sidecars/winc_launcher/
│   ├── sidecar.json                   # 右侧辅助栏入口配置
│   ├── package.json
│   ├── main.mjs                       # 本地 Sidecar 服务（使用内置 sidecar_sdk）
│   └── index.html                     # 单文件前端页面（主题同步 + 中英自适应）
└── skills/winc/
    └── SKILL.md                       # /winc 对话指令定义
```

## 本地校验

使用 Antigravity CLI 做严格模式校验：

```bash
agy plugin validate ~/.gemini/config/plugins/open-in-winc --strict
```

## 开源协议

[MIT](./LICENSE)
