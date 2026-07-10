import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';

// The composition root (src/app/providers.ts) is the ONLY place outside src/core
// allowed to name a concrete provider implementation. Stores, features, and
// components must depend on the interfaces (core/providers) via app/providers —
// otherwise the future AI-provider swap breaks.

const SRC = path.join(__dirname, '..');
const CONCRETE = [/from\s+'.*\/core\/ruleBasedRecommender'/, /from\s+'.*\/core\/staticNutritionProvider'/];

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

describe('Provider Architecture', () => {
  const offenders = walk(SRC).filter((file) => {
    const rel = path.relative(SRC, file).split(path.sep).join('/');
    if (rel.startsWith('core/')) return false; // core may reference its own impls (incl. tests)
    if (rel === 'app/providers.ts') return false; // the composition root
    const content = fs.readFileSync(file, 'utf-8');
    return CONCRETE.some((re) => re.test(content));
  });

  it('only the composition root imports concrete provider implementations', () => {
    expect(offenders.map((f) => path.relative(SRC, f))).toEqual([]);
  });

  it('stores import providers via the composition root, never impls', () => {
    const storeFiles = walk(path.join(SRC, 'store'));
    storeFiles.forEach((file) => {
      const content = fs.readFileSync(file, 'utf-8');
      CONCRETE.forEach((re) => expect(content).not.toMatch(re));
    });
  });
});
