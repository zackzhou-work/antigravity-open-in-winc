import { spawn } from 'node:child_process';
import {
  accessSync,
  constants as fsConstants,
  existsSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SidecarApp, Response } from 'sidecar_sdk';

const __dirname = dirname(fileURLToPath(import.meta.url));
const LINE_SUFFIX_RE = /^(.*):(\d+(?:-\d+|:\d+)?)$/;
const MAX_RECENT = 10;

const DATA_DIR = process.env.ANTIGRAVITY_EXECUTABLE_DATA_DIR || __dirname;
const RECENT_FILE = join(DATA_DIR, 'recent_projects.json');

function isExecutable(filePath) {
  if (!filePath) return false;
  try {
    accessSync(filePath, fsConstants.X_OK);
    return statSync(filePath).isFile();
  } catch {
    return false;
  }
}

function findWincBin() {
  const candidates = [
    process.env.WINC_BIN,
    '/Applications/winc.app/Contents/MacOS/winc',
    join(homedir(), 'Applications/winc.app/Contents/MacOS/winc'),
  ];

  for (const dir of (process.env.PATH || '').split(delimiter)) {
    if (dir) candidates.push(join(dir, 'winc'));
  }

  for (const candidate of candidates) {
    if (isExecutable(candidate)) return candidate;
  }
  return '';
}

function normalizePath(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('file://')) {
    try {
      return fileURLToPath(trimmed);
    } catch {
      return '';
    }
  }
  if (trimmed === '~') return homedir();
  if (trimmed.startsWith('~/')) return join(homedir(), trimmed.slice(2));
  return resolve(trimmed);
}

function resolveLaunchTarget(raw) {
  if (typeof raw !== 'string' || !raw.trim()) {
    return { code: 'EMPTY_PATH', error: 'Path is required.' };
  }
  const trimmed = raw.trim();

  if (trimmed.startsWith('file://')) {
    const fsPath = normalizePath(trimmed);
    if (!fsPath) return { code: 'INVALID_URI', detail: trimmed, error: `Invalid URI: ${trimmed}` };
    if (!existsSync(fsPath)) return { code: 'PATH_NOT_FOUND', detail: fsPath, error: `Path not found: ${fsPath}` };
    return { target: fsPath, basePath: fsPath, isDirectory: statSync(fsPath).isDirectory() };
  }

  const directPath = normalizePath(trimmed);
  if (directPath && existsSync(directPath)) {
    return { target: directPath, basePath: directPath, isDirectory: statSync(directPath).isDirectory() };
  }

  // Support Winc's file:line[:col] and file:start-end syntax.
  const match = trimmed.match(LINE_SUFFIX_RE);
  if (match) {
    const basePath = normalizePath(match[1]);
    if (basePath && existsSync(basePath) && statSync(basePath).isFile()) {
      return { target: `${basePath}:${match[2]}`, basePath, isDirectory: false };
    }
  }

  const detail = directPath || trimmed;
  return { code: 'PATH_NOT_FOUND', detail, error: `Path not found: ${detail}` };
}

function extractConfigWorkspaces(config) {
  if (!config || typeof config !== 'object') return [];
  const candidates = [];
  const push = (val) => {
    if (typeof val === 'string' && val.trim()) candidates.push(val.trim());
    else if (Array.isArray(val)) val.forEach(push);
  };
  push(config.workspaceUris);
  push(config.workspaceUri);
  push(config.workspaces);
  push(config.projectPath);

  const seen = new Set();
  const result = [];
  for (const raw of candidates) {
    const fsPath = normalizePath(raw);
    if (!fsPath || seen.has(fsPath)) continue;
    seen.add(fsPath);
    result.push(fsPath);
  }
  return result;
}

function readRecent() {
  try {
    if (!existsSync(RECENT_FILE)) return [];
    const parsed = JSON.parse(readFileSync(RECENT_FILE, 'utf-8'));
    if (!Array.isArray(parsed)) return [];
    const valid = [];
    const seen = new Set();
    for (const item of parsed) {
      const p = typeof item?.path === 'string' ? item.path : '';
      if (!p || seen.has(p) || !existsSync(p)) continue;
      seen.add(p);
      valid.push({
        path: p,
        name: basename(p) || p,
        lastOpenedAt: typeof item.lastOpenedAt === 'number' ? item.lastOpenedAt : Date.now(),
      });
      if (valid.length >= MAX_RECENT) break;
    }
    return valid;
  } catch {
    return [];
  }
}

function writeRecent(list) {
  try {
    mkdirSync(dirname(RECENT_FILE), { recursive: true });
    writeFileSync(RECENT_FILE, JSON.stringify(list.slice(0, MAX_RECENT), null, 2), 'utf-8');
  } catch {
    // Non-fatal: launching Winc still succeeds if recent history cannot be persisted.
  }
}

function recordRecentDirectory(dirPath) {
  const existing = readRecent().filter((item) => item.path !== dirPath);
  const updated = [
    { path: dirPath, name: basename(dirPath) || dirPath, lastOpenedAt: Date.now() },
    ...existing,
  ].slice(0, MAX_RECENT);
  writeRecent(updated);
  return updated;
}

const app = new SidecarApp();

app.page('/', () => readFileSync(join(__dirname, 'index.html'), 'utf-8'));

app.api('/api/info', () => {
  const wincPath = findWincBin();
  return {
    wincInstalled: Boolean(wincPath),
    wincPath,
    workspaces: extractConfigWorkspaces(app.config),
    recent: readRecent(),
  };
}, 'GET');

app.api('/api/open', (data) => {
  const wincBin = findWincBin();
  if (!wincBin) {
    return new Response(
      JSON.stringify({ ok: false, code: 'WINC_NOT_FOUND', error: 'Winc executable not found.' }),
      { status: 500, contentType: 'application/json' },
    );
  }

  const rawPath = typeof data?.path === 'string' ? data.path : '';
  const newInstance = Boolean(data?.newInstance);
  const addToCurrent = Boolean(data?.addToCurrent);
  const resolved = resolveLaunchTarget(rawPath);
  if (resolved.error) {
    return new Response(
      JSON.stringify({ ok: false, code: resolved.code, detail: resolved.detail, error: resolved.error }),
      { status: 400, contentType: 'application/json' },
    );
  }

  const args = addToCurrent
    ? ['-a', resolved.target]
    : newInstance
      ? ['-n', resolved.target]
      : [resolved.target];
  try {
    const child = spawn(wincBin, args, { detached: true, stdio: 'ignore' });
    child.on('error', () => {});
    child.unref();
    const recent = resolved.isDirectory ? recordRecentDirectory(resolved.basePath) : readRecent();
    return { ok: true, target: resolved.target, newInstance, addToCurrent, recent };
  } catch (err) {
    return new Response(
      JSON.stringify({
        ok: false,
        code: 'LAUNCH_FAILED',
        detail: err?.message || String(err),
        error: `Failed to launch Winc: ${err?.message || String(err)}`,
      }),
      { status: 500, contentType: 'application/json' },
    );
  }
}, 'POST');

app.run();
