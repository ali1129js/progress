import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const BLOCKED = [
  /\bbayerali\b/i,
  /\bbayer\b/i,
  /shift[\s-]?trainer/i,
  /schicht-trainer/i,
  /abweichungsbogen/i,
  /deviation report/i,
  /\bpas-x\b/i,
  /\bRESTRICTED\b/,
  /waiting on Ali/i,
  /\bcitizenship\b/i,
  /\bimmigration\b/i,
  /naturalis[sz]ation/i,
  /time-sensitive answers/i,
  /einb[uü]rgerung/i,
  /github\.com\/ali1129js\/portfolio-next/i,
  /github\.com\/users\/ali1129js\/projects\//i,
  /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i,
];

const SKIP_DIR = new Set(['node_modules', '.git', 'dist']);

function walk(dir: string, acc: string[] = []): string[] {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (name.name.startsWith('.') && name.name !== '.github') continue;
    const p = join(dir, name.name);
    if (name.isDirectory()) {
      if (SKIP_DIR.has(name.name)) continue;
      walk(p, acc);
    } else if (/\.(tsx?|jsx?|css|html|json|md|yml|svg|txt)$/i.test(name.name)) {
      acc.push(p);
    }
  }
  return acc;
}

function walkDist(dir: string, acc: string[] = []): string[] {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) walkDist(p, acc);
    else acc.push(p);
  }
  return acc;
}

function findings(files: string[]): string[] {
  const hits: string[] = [];
  for (const file of files) {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    for (const re of BLOCKED) {
      const m = text.match(re);
      if (m) hits.push(`${file}: ${m[0]}`);
    }
  }
  return hits;
}

describe('leak-guard', () => {
  it('keeps source and public data free of blocked private content', () => {
    const files = walk(root).filter(
      (f) => !f.includes(`${root}/dist/`) && !f.endsWith('leak-guard.test.ts'),
    );
    expect(findings(files), findings(files).join('\n')).toEqual([]);
  });

  it('keeps the production build free of blocked private content when dist exists', () => {
    const dist = join(root, 'dist');
    if (!existsSync(dist)) return;
    const hits = findings(walkDist(dist));
    expect(hits, hits.join('\n')).toEqual([]);
  });
});
