# Pre-launch allergen safety review

Open items that MUST be reviewed before launch. Allergen handling is a safety
surface: a silent miss serves an allergen to someone who told us not to.

## Open items

### 1. Recipe allergen tagging completeness (data audit)
Every allergen guarantee in the app (hard filter, "safe for my allergies"
toggle, detail tags) is only as reliable as each recipe's `allergens` array.
An untagged omission — a dish that contains dairy but wasn't tagged `dairy` —
is invisible to code: the contradiction tests can't catch data that isn't there.

- [x] Automated word-level audit now runs in the suite
      (src/data/seed/allergenAudit.test.ts): any ingredient whose name mentions
      a canonical allergen must be tagged; false positives need a justified
      entry in its EXCEPTIONS list. First run caught a real omission — Okra
      Soup with Shrimp used "Fish or vegetable stock" untagged as 'fish';
      fixed in seed v3.
- [ ] The audit is name-based and cannot see allergens hidden behind neutral
      ingredient names ("stock", "seasoning cube", "flour"). A human pass over
      all 40 seed recipes is still required before launch.
- [ ] Decide the policy for user-authored recipes (when that ships): require
      explicit allergen confirmation, don't default to "none".

### 2. Free-text allergy normalization limits
`normalizeAllergen` (src/core/allergens.ts) maps common English synonyms
("groundnuts" → peanuts, "shrimp" → shellfish) to canonical tokens, applied
both at profile entry and inside the recommender's hard filter. It does NOT
cover misspellings, other languages (e.g. "arachide"), or novel phrasings —
unknown entries pass through as free text and will never match a canonical
recipe tag.

- [ ] Decide whether free entry should be confirm-against-known-list instead
      of a passthrough, or add fuzzy matching with explicit user confirmation.
- [ ] The suggestion buttons remain the reliable path; keep them prominent.

## Already mitigated (keep true)

- Hard filter normalizes BOTH sides of the comparison (profile entries and
  recipe tags) — case/synonym variants cannot silently miss
  (src/core/ruleBasedRecommender.ts, tested in src/core/allergens.test.ts).
- Empty plan slots are preferred over unsafe fallbacks; the engine records why
  a slot is empty and the UI surfaces it.
- Allergens never render in the plan UI (asserted in tests).
- The recipe detail page says "no common allergens **tagged**" (not an
  affirmative "allergen-free" claim) and carries a check-the-ingredients
  disclaimer for severe allergies.
