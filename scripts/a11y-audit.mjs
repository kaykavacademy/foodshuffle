import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const { AxeBuilder } = require('@axe-core/playwright');

const BASE = 'http://localhost:4173';
const browser = await chromium.launch();

async function onboard(page, { allergen } = {}) {
  await page.goto(BASE + '/');
  await page.getByRole('heading', { name: 'What should we call you?' }).waitFor();
  await page.getByLabel('Your name').fill('Ada');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const skip = () => page.getByRole('button', { name: 'Skip', exact: true }).click();
  await skip(); await skip(); await skip();
  if (allergen) {
    await page.getByRole('button', { name: `+ ${allergen}` }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  } else await skip();
  await skip(); await skip();
  await page.getByRole('radio', { name: /Maintain/ }).check();
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await skip(); await skip();
  await page.getByRole('heading', { name: 'This Week' }).waitFor();
}

async function axeScan(page, label) {
  // let reveal/transition animations settle: axe measures rendered contrast,
  // and mid-animation opacity produces false positives
  await page.waitForTimeout(900);
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const v = results.violations;
  console.log(`\n=== ${label}: ${v.length} violation type(s) ===`);
  for (const violation of v) {
    console.log(`  [${violation.impact}] ${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`);
    violation.nodes.slice(0, 3).forEach((n) => console.log(`      ${n.target.join(' ')}`));
  }
  return v.length;
}

async function overflowCheck(page, label) {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.waitForTimeout(300);
  const over = await page.evaluate(() => ({
    scrollW: document.documentElement.scrollWidth,
    innerW: window.innerWidth
  }));
  const bad = over.scrollW > over.innerW;
  console.log(`  320px overflow @ ${label}: scrollWidth=${over.scrollW} ${bad ? '❌ HORIZONTAL SCROLL' : '✓'}`);
  await page.setViewportSize({ width: 1280, height: 900 });
  return bad;
}

let total = 0;
for (const scheme of ['light', 'dark']) {
  console.log(`\n########## THEME: ${scheme.toUpperCase()} ##########`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();

  // Onboarding step 1 (fresh)
  await page.goto(BASE + '/');
  await page.getByRole('heading', { name: 'What should we call you?' }).waitFor();
  total += await axeScan(page, 'Onboarding step 1');
  total += (await overflowCheck(page, 'onboarding')) ? 1 : 0;

  // complete onboarding + generate plan
  await onboard(page, { allergen: 'Peanuts' });
  await page.getByRole('button', { name: 'Generate my week' }).click();
  await page.getByText('Avg daily calories').waitFor();
  total += await axeScan(page, 'This Week (with plan)');
  total += (await overflowCheck(page, 'this week')) ? 1 : 0;

  // swap modal open
  await page.getByRole('button', { name: 'Swap', exact: true }).first().click();
  await page.getByRole('dialog').waitFor();
  total += await axeScan(page, 'This Week + swap modal open');
  await page.keyboard.press('Escape');

  // Recipes
  await page.goto(BASE + '/recipes');
  await page.getByText(/of \d+ recipes/).waitFor();
  total += await axeScan(page, 'Recipes browse');
  total += (await overflowCheck(page, 'recipes')) ? 1 : 0;

  // Recipe detail
  await page.getByRole('heading', { name: 'Classic Jollof Rice' }).click();
  await page.getByRole('heading', { name: 'Ingredients' }).waitFor();
  total += await axeScan(page, 'Recipe detail');
  total += (await overflowCheck(page, 'detail')) ? 1 : 0;

  // Fridge with results
  await page.goto(BASE + '/fridge');
  await page.getByLabel('What’s in your fridge?').fill('rice, tomatoes, chicken');
  await page.getByRole('button', { name: 'Find recipes' }).click();
  await page.getByText(/match/).first().waitFor();
  total += await axeScan(page, 'Fridge (results)');
  total += (await overflowCheck(page, 'fridge')) ? 1 : 0;

  // Profile
  await page.goto(BASE + '/profile');
  await page.getByText('Your daily targets').waitFor();
  total += await axeScan(page, 'Profile');
  total += (await overflowCheck(page, 'profile')) ? 1 : 0;

  await ctx.close();
}

await browser.close();
console.log(`\nTOTAL ISSUES (violation types + overflows): ${total}`);
