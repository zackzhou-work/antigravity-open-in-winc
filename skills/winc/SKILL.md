---
name: winc
description: Open the active project workspace or a specific file (with optional line/column) in Winc on macOS. Trigger when the user runs /winc or asks to open the project or a file in Winc.
---

# Open in Winc

Open the active workspace folder or a requested file location in [Winc](https://winc.si).

## Usage

- `/winc` — open the active workspace root in Winc.
- `/winc <file>[:line[:col]]` — open a file and optionally jump to a line or range (for example, `src/app.ts:42` or `src/app.ts:10-20`).
- `/winc -a [target]` — add the folder to the current Winc window's project.
- `/winc -n [target]` — start a separate Winc process instead of handing off to the running instance.

## Procedure

1. Resolve the target path:
   - If the user passed a file or directory argument, resolve relative paths against the active workspace root while preserving any `:line`, `:line:col`, or `:start-end` suffix.
   - If no target was given, use the active workspace root directory.
   - If there is no active workspace and no path was provided, ask the user which directory or file to open.
2. Locate the Winc executable in order:
   - `$WINC_BIN` (if set and executable)
   - `/Applications/winc.app/Contents/MacOS/winc`
   - `~/Applications/winc.app/Contents/MacOS/winc`
   - `winc` on `PATH`
   If none exist, tell the user that Winc was not found.
3. Launch Winc with the resolved target (passing `-a` or `-n` before `"<target>"` if requested):

   ```bash
   "<winc-bin>" "<target>"
   ```

4. Confirm in one short sentence what was opened. If the terminal sandbox blocks launching Winc, rerun only the launch command outside the sandbox.
