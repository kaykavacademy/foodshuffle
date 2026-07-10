import { describe, it, expect } from 'vitest';
import { seedRecipes } from './index';
import { normalizeAllergen, CANONICAL_ALLERGENS } from '../../core/allergens';

/**
 * SAFETY AUDIT: every seed recipe whose ingredient names mention a canonical
 * allergen must carry that allergen tag. An untagged omission is invisible to
 * the hard filter — this is the automated backstop for the data audit item in
 * prd_docs/allergen-safety-review.md.
 *
 * The scan is word-level over ingredient names + normalizedNames, so it
 * over-triggers on compounds that merely CONTAIN an allergen word. Those go in
 * EXCEPTIONS with a justification — never silence a finding without one.
 */

// ingredient-name (lowercased, exact) -> allergens it must NOT be counted as
const EXCEPTIONS: Record<string, string[]> = {
  // coconut milk is not dairy (nor, botanically, a tree nut in this app's set)
  'coconut milk': ['dairy']
};

function flaggedAllergens(name: string): Set<string> {
  const canonical = new Set<string>(CANONICAL_ALLERGENS);
  const words = name.toLowerCase().split(/[^a-z]+/).filter(Boolean);
  const hits = new Set<string>();
  for (const candidate of [name, ...words]) {
    const norm = normalizeAllergen(candidate);
    if (canonical.has(norm)) hits.add(norm);
  }
  const excused = EXCEPTIONS[name.trim().toLowerCase()] ?? [];
  excused.forEach((a) => hits.delete(a));
  return hits;
}

describe('seed allergen tagging audit', () => {
  it('every ingredient that names a canonical allergen is tagged on its recipe', () => {
    const findings: string[] = [];
    for (const recipe of seedRecipes) {
      const tagged = new Set(recipe.allergens.map(normalizeAllergen));
      for (const ing of recipe.ingredients) {
        for (const source of [ing.name, ing.normalizedName ?? '']) {
          if (!source) continue;
          for (const allergen of flaggedAllergens(source)) {
            if (!tagged.has(allergen)) {
              findings.push(
                `${recipe.name}: ingredient "${ing.name}" mentions '${allergen}' but allergens = [${recipe.allergens.join(', ')}]`
              );
            }
          }
        }
      }
    }
    expect(findings).toEqual([]);
  });

  it('exceptions list only excuses ingredients that actually exist in the seed', () => {
    const allIngredients = new Set(
      seedRecipes.flatMap((r) => r.ingredients.map((i) => i.name.trim().toLowerCase()))
    );
    for (const excused of Object.keys(EXCEPTIONS)) {
      expect(allIngredients, `stale exception: "${excused}"`).toContain(excused);
    }
  });
});
