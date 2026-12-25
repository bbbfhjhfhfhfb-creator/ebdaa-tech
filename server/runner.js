import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';

const execFileAsync = promisify(execFile);
const TIMEOUT_MS = 5000;
const MAX_OUTPUT = 64 * 1024;

function clampOutput(str) {
  if (!str) return '';
  return str.length > MAX_OUTPUT ? str.slice(0, MAX_OUTPUT) + '\n... [output truncated]' : str;
}

export async function runCode({ language, code }) {
  const lang = (language || '').toLowerCase();
  const started = Date.now();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ebdaa-run-'));

  try {
    if (lang === 'json') {
      try {
        const parsed = JSON.parse(code);
        return {
          ok: true,
          stdout: JSON.stringify(parsed, null, 2),
          stderr: '',
          durationMs: Date.now() - started,
          runtime: 'JSON Validator'
        };
      } catch (e) {
        return { ok: false, stdout: '', stderr: e.message, durationMs: Date.now() - started, runtime: 'JSON Validator' };
      }
    }

    if (lang === 'xml') {
      // Basic well-formedness tag stack validator
      const stripped = code.replace(/<\?[\s\S]*?\?>/g, '').replace(/<!--[\s\S]*?-->/g, '');
      const tagRe = /<\/?([a-zA-Z_][\w:.-]*)(?:\s[^>]*)?\/?>/g;
      const stack = [];
      let m;
      while ((m = tagRe.exec(stripped)) !== null) {
        const raw = m[0];
        const tag = m[1];
        if (raw.endsWith('/>')) continue;
        if (raw.startsWith('</')) {
          const top = stack.pop();
          if (top !== tag) {
            return {
              ok: false,
              stdout: '',
              stderr: `XML mismatch: expected </${top || 'none'}>, got </${tag}>`,
              durationMs: Date.now() - started,
              runtime: 'XML Validator'
            };
          }
        } else {
          stack.push(tag);
        }
      }
      if (stack.length > 0) {
        return {
          ok: false,
          stdout: '',
          stderr: `XML unclosed tag(s): ${stack.join(', ')}`,
          durationMs: Date.now() - started,
          runtime: 'XML Validator'
        };
      }
      return { ok: true, stdout: 'XML is well-formed (valid tag hierarchy).', stderr: '', durationMs: Date.now() - started, runtime: 'XML Validator' };
    }

    if (lang === 'sql') {
      const db = new DatabaseSync(':memory:');
      try {
        const statements = code
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);
        const results = [];
        for (const stmt of statements) {
          const isSelect = /^(select|pragma|with|explain)\b/i.test(stmt);
          if (isSelect) {
            const rows = db.prepare(stmt).all();
            results.push({ type: 'table', sql: stmt, rows });
          } else {
            const info = db.prepare(stmt).run();
            results.push({ type: 'exec', sql: stmt, changes: Number(info.changes || 0) });
          }
        }
        return {
          ok: true,
          stdout: JSON.stringify(results, null, 2),
          stderr: '',
          sqlResults: results,
          durationMs: Date.now() - started,
          runtime: 'SQLite In-Memory Engine'
        };
      } finally {
        db.close();
      }
    }

    if (lang === 'javascript' || lang === 'js') {
      const file = path.join(tmpDir, 'main.mjs');
      fs.writeFileSync(file, code, 'utf8');
      const { stdout, stderr } = await execFileAsync('node', ['--no-warnings', file], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: `Node.js ${process.version}` };
    }

    if (lang === 'typescript' || lang === 'ts') {
      const file = path.join(tmpDir, 'main.ts');
      fs.writeFileSync(file, code, 'utf8');
      const { stdout, stderr } = await execFileAsync('node', ['--experimental-strip-types', '--no-warnings', file], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: `Node.js TS (${process.version})` };
    }

    if (lang === 'python' || lang === 'py') {
      const file = path.join(tmpDir, 'main.py');
      fs.writeFileSync(file, code, 'utf8');
      const { stdout, stderr } = await execFileAsync('python3', ['-I', file], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: 'Python 3.12' };
    }

    if (lang === 'php') {
      const file = path.join(tmpDir, 'main.php');
      fs.writeFileSync(file, code, 'utf8');
      const { stdout, stderr } = await execFileAsync('php', ['-d', 'disable_functions=exec,shell_exec,system,passthru,popen,proc_open', file], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: 'PHP CLI' };
    }

    if (lang === 'c') {
      const src = path.join(tmpDir, 'main.c');
      const bin = path.join(tmpDir, 'main');
      fs.writeFileSync(src, code, 'utf8');
      await execFileAsync('gcc', [src, '-o', bin, '-lm'], { timeout: TIMEOUT_MS, cwd: tmpDir });
      const { stdout, stderr } = await execFileAsync(bin, [], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: 'GCC (C)' };
    }

    if (lang === 'cpp' || lang === 'c++') {
      const src = path.join(tmpDir, 'main.cpp');
      const bin = path.join(tmpDir, 'main');
      fs.writeFileSync(src, code, 'utf8');
      await execFileAsync('g++', [src, '-std=c++17', '-o', bin, '-lm'], { timeout: TIMEOUT_MS, cwd: tmpDir });
      const { stdout, stderr } = await execFileAsync(bin, [], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: 'G++ (C++17)' };
    }

    if (lang === 'java') {
      const classMatch = code.match(/public\s+class\s+([A-Za-z_]\w*)/);
      const className = classMatch ? classMatch[1] : 'Main';
      const src = path.join(tmpDir, `${className}.java`);
      fs.writeFileSync(src, code, 'utf8');
      await execFileAsync('javac', [src], { timeout: TIMEOUT_MS * 2, cwd: tmpDir });
      const { stdout, stderr } = await execFileAsync('java', ['-cp', tmpDir, className], { timeout: TIMEOUT_MS, maxBuffer: MAX_OUTPUT, cwd: tmpDir });
      return { ok: true, stdout: clampOutput(stdout), stderr: clampOutput(stderr), durationMs: Date.now() - started, runtime: 'OpenJDK Java' };
    }

    return {
      ok: false,
      stdout: '',
      stderr: `Language "${language}" runs in the live browser preview or is not directly executable via CLI.`,
      durationMs: Date.now() - started,
      runtime: 'Unsupported'
    };
  } catch (err) {
    return {
      ok: false,
      stdout: clampOutput(err.stdout || ''),
      stderr: clampOutput(err.stderr || err.message || 'Execution error'),
      durationMs: Date.now() - started,
      runtime: lang
    };
  } finally {
    try {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    } catch {
      // ignore cleanup failures
    }
  }
}
