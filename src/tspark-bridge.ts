import { execFile } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';

const execFileP = promisify(execFile);

interface TsparkErrorPayload {
  code?: string;
  message?: string;
}

interface TsparkResult {
  ok?: boolean;
  errors?: TsparkErrorPayload[];
}

function executablePath(): string {
  const configured = process.env.TERMINAL_SESSIONS_TSPARK;
  const candidate = configured || path.join(os.homedir(), '.local', 'bin', 'tspark');
  if (!fs.existsSync(candidate)) {
    throw new Error('The split-pane restore component is missing from this extension install.');
  }
  return candidate;
}

function parseResult(stdout: string): TsparkResult | undefined {
  const line = stdout.trim().split('\n').filter(Boolean).at(-1);
  if (!line) return undefined;
  try { return JSON.parse(line) as TsparkResult; }
  catch { return undefined; }
}

async function run(
  command: 'save' | 'wake',
  session: string,
  tmuxPath: string,
  prefix: string,
): Promise<void> {
  let stdout = '';
  try {
    const result = await execFileP(executablePath(), [
      command, session, '--json', '--prefix', prefix, '--tmux-path', tmuxPath,
    ], { maxBuffer: 4 * 1024 * 1024 });
    stdout = result.stdout;
  } catch (error) {
    const failed = error as { stdout?: string; stderr?: string; message?: string };
    stdout = failed.stdout || '';
    const payload = parseResult(stdout);
    const detail = payload?.errors?.[0];
    throw new Error(detail?.message || detail?.code || failed.stderr?.trim() || failed.message || `${command} failed`);
  }
  const payload = parseResult(stdout);
  if (!payload?.ok) {
    const detail = payload?.errors?.[0];
    throw new Error(detail?.message || detail?.code || `${command} failed`);
  }
}

export function saveTopology(session: string, tmuxPath: string, prefix: string): Promise<void> {
  return run('save', session, tmuxPath, prefix);
}

export function wakeTopology(session: string, tmuxPath: string, prefix: string): Promise<void> {
  return run('wake', session, tmuxPath, prefix);
}
