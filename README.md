# Open in Winc

English | [简体中文](./README.zh-CN.md)

A Google Antigravity Desktop plugin that opens the active project workspace—or specific files and line numbers—in [Winc](https://winc.si) on macOS.

<p align="center">
  <img src="./assets/preview-en.png" alt="Open in Winc side pane preview" width="580" />
</p>

## Features

- **Side Pane Launcher (`Winc`)** — Zero-token, zero-LLM launcher in Antigravity Desktop's auxiliary side pane (`⋮ → Plugins → Winc` or `+ → Winc`).
  - **Current Session vs. Recent**: Clearly separates workspaces bound to the active conversation from previously opened projects.
  - **Auto-open**: Optionally launches Winc automatically when opening the pane in a single-project session (toggleable in the header).
  - **Per-project quick actions**: Open in Winc, launch a separate Winc instance (`-n`), add the folder to the current Winc window (`-a`), or copy the full path.
  - **Native theming & auto-localization**: Follows Antigravity Desktop's light/dark theme tokens and switches UI copy between English and Simplified Chinese based on locale.
- **`/winc` Slash Command** — Open the active workspace or jump straight to a file location from chat (for example, `/winc` or `/winc src/app.ts:42`).

## Requirements

- macOS
- [Antigravity Desktop](https://antigravity.google)
- [Winc](https://winc.si) installed in `/Applications/winc.app`, `~/Applications/winc.app`, on `PATH`, or pointed to by `WINC_BIN`

## Installation

### Option 1: Antigravity CLI (Recommended)

```bash
agy plugin install https://github.com/zackzhou-work/antigravity-open-in-winc
```

### Option 2: Manual `git clone`

If you don't use the `agy` CLI (or prefer updating via `git pull`):

```bash
git clone https://github.com/zackzhou-work/antigravity-open-in-winc.git ~/.gemini/config/plugins/open-in-winc
```

### Enable the Plugin

Open **Plugins → Installed** in Antigravity Desktop, find **Open in Winc**, and enable it.
> If it does not appear immediately, refresh the plugins view or restart Antigravity Desktop once so the new sidecar directory is indexed.

## Usage

### Side Pane (`Winc`)

Open **Winc** from the conversation overflow menu (`⋮ → Plugins → Winc`) or the side pane `+` menu.

| Action | CLI Equivalent | Behavior |
| --- | --- | --- |
| **Open** (or click row) | `winc <path>` | Hands off to the running Winc process (single Dock icon). |
| **New instance** | `winc -n <path>` | Starts a separate Winc process (appears as an additional Dock icon on macOS). |
| **Add to current window** | `winc -a <path>` | Adds the folder to the currently active Winc window's project. |
| **Copy path** | — | Copies the absolute folder path to the clipboard. |
| **Auto-open** toggle | — | When on, opening the pane in a single-project conversation launches Winc immediately. |

### Chat Command (`/winc`)

- `/winc` — Open the active workspace root in Winc.
- `/winc src/main.ts:42` — Open a file and jump to line 42 (`file:line:col` and `file:start-end` also work).
- `/winc -a` — Add the active workspace to the current Winc window.
- `/winc -n` — Open in a separate Winc process.

## Configuration

If Winc is installed outside standard locations (`/Applications/winc.app`, `~/Applications/winc.app`, or `PATH`), set the `WINC_BIN` environment variable to the full path of the `winc` executable before starting Antigravity Desktop.

## Project Structure

```text
.
├── plugin.json                        # Plugin manifest
├── assets/logo.svg                    # Plugin icon
├── sidecars/winc_launcher/
│   ├── sidecar.json                   # Auxiliary side pane entrypoint
│   ├── package.json
│   ├── main.mjs                       # Local HTTP backend (uses bundled sidecar_sdk)
│   └── index.html                     # Single-file UI with EN/ZH i18n and theme sync
└── skills/winc/
    └── SKILL.md                       # /winc slash command skill
```

## Development & Validation

Validate the plugin manifest and layout with the Antigravity CLI:

```bash
agy plugin validate ~/.gemini/config/plugins/open-in-winc --strict
```

## License

[MIT](./LICENSE)
