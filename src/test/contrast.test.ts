import { describe, it, expect } from 'vitest';

// ============================================================================
// WCAG 2.1 Contrast Calculation Utilities
// ============================================================================

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleanHex = hex.replace('#', '').trim();
  if (cleanHex.length !== 3 && cleanHex.length !== 6) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  const r = parseInt(cleanHex.length === 3 ? cleanHex[0] + cleanHex[0] : cleanHex.substring(0, 2), 16);
  const g = parseInt(cleanHex.length === 3 ? cleanHex[1] + cleanHex[1] : cleanHex.substring(2, 4), 16);
  const b = parseInt(cleanHex.length === 3 ? cleanHex[2] + cleanHex[2] : cleanHex.substring(4, 6), 16);
  return { r, g, b };
}

function getLuminanceComponent(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}

function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const R = getLuminanceComponent(r);
  const G = getLuminanceComponent(g);
  const B = getLuminanceComponent(b);
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

export function getContrastRatio(color1: string, color2: string): number {
  const l1 = getRelativeLuminance(color1);
  const l2 = getRelativeLuminance(color2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  const ratio = (lighter + 0.05) / (darker + 0.05);
  return Math.round(ratio * 100) / 100;
}

// ============================================================================
// Design System Theme Variables
// ============================================================================

const LIGHT_THEME = {
  bg: '#f3e8cc',
  surface: '#fbf6ea',
  text: '#18542a',
  textMuted: '#3c5a44',
  primary: '#18542a',
  primaryFg: '#ffffff',
  accent: '#c2410c',
  accentFg: '#ffffff',
  danger: '#c92114',
  dangerFg: '#ffffff',
  highlight: '#ffc926',
  highlightFg: '#12180f',
  success: '#9abc05',
  successFg: '#12180f',
  disabledBg: '#dfd7c0',
  disabledFg: '#404a3d',
};

const DARK_THEME = {
  bg: '#12180f',
  surface: '#1b2416',
  text: '#f3e8cc',
  textMuted: '#c3cbb2',
  primary: '#7fce8f',
  primaryFg: '#0e1409',
  accent: '#ff8a4d',
  accentFg: '#12180f',
  danger: '#ff6a5c',
  dangerFg: '#12180f',
  highlight: '#ffc926',
  highlightFg: '#12180f',
  success: '#b6dc3a',
  successFg: '#12180f',
  disabledBg: '#283222',
  disabledFg: '#90a08a',
};

// ============================================================================
// Test Declarations
// ============================================================================

describe('Design System Contrast Guardrails', () => {
  describe('Light Theme Contrast Ratios', () => {
    it('verifies standard text elements meet WCAG AA (>= 4.5:1)', () => {
      // Body Text on Background
      expect(getContrastRatio(LIGHT_THEME.text, LIGHT_THEME.bg)).toBeGreaterThanOrEqual(4.5);
      // Body Text on Surface
      expect(getContrastRatio(LIGHT_THEME.text, LIGHT_THEME.surface)).toBeGreaterThanOrEqual(4.5);
      // Muted Text on Surface
      expect(getContrastRatio(LIGHT_THEME.textMuted, LIGHT_THEME.surface)).toBeGreaterThanOrEqual(4.5);
    });

    it('verifies solid color buttons and tags meet readability thresholds', () => {
      // Primary Fills (Forest Green on White) - Text
      expect(getContrastRatio(LIGHT_THEME.primary, LIGHT_THEME.primaryFg)).toBeGreaterThanOrEqual(4.5);
      // Danger Fills (Tomato Burst on White) - Text
      expect(getContrastRatio(LIGHT_THEME.danger, LIGHT_THEME.dangerFg)).toBeGreaterThanOrEqual(4.5);
      // Success Fills (Kiwi on Forest Green) - Text
      expect(getContrastRatio(LIGHT_THEME.success, LIGHT_THEME.successFg)).toBeGreaterThanOrEqual(4.5);
      // Highlight Fills (Sunshine on Forest Green) - Text
      expect(getContrastRatio(LIGHT_THEME.highlight, LIGHT_THEME.highlightFg)).toBeGreaterThanOrEqual(4.5);
      // Disabled State Fills - Text
      expect(getContrastRatio(LIGHT_THEME.disabledBg, LIGHT_THEME.disabledFg)).toBeGreaterThanOrEqual(4.5);

      // Accent Fills (Darkened Crisp Carrot with White text) - Text.
      // Accent buttons/tags render 12-16px text, which never qualifies as WCAG
      // "large" (>= 24px, or >= 18.66px bold), so the fill must clear the full
      // normal-text threshold of 4.5:1 — no 3.0:1 large-text carve-out.
      expect(getContrastRatio(LIGHT_THEME.accent, LIGHT_THEME.accentFg)).toBeGreaterThanOrEqual(4.5);
    });

    it('verifies the accent focus indicator meets non-text contrast (>= 3.0:1)', () => {
      // :focus-visible outlines are drawn in --accent over bg and surface
      expect(getContrastRatio(LIGHT_THEME.accent, LIGHT_THEME.bg)).toBeGreaterThanOrEqual(3.0);
      expect(getContrastRatio(LIGHT_THEME.accent, LIGHT_THEME.surface)).toBeGreaterThanOrEqual(3.0);
    });
  });

  describe('Dark Theme Contrast Ratios', () => {
    it('verifies standard text elements meet WCAG AA (>= 4.5:1)', () => {
      // Body Text on Background
      expect(getContrastRatio(DARK_THEME.text, DARK_THEME.bg)).toBeGreaterThanOrEqual(4.5);
      // Body Text on Surface
      expect(getContrastRatio(DARK_THEME.text, DARK_THEME.surface)).toBeGreaterThanOrEqual(4.5);
      // Muted Text on Surface
      expect(getContrastRatio(DARK_THEME.textMuted, DARK_THEME.surface)).toBeGreaterThanOrEqual(4.5);
    });

    it('verifies solid color buttons and tags meet readability thresholds (>= 4.5:1)', () => {
      // Primary Fills (Light Green on Dark Green)
      expect(getContrastRatio(DARK_THEME.primary, DARK_THEME.primaryFg)).toBeGreaterThanOrEqual(4.5);
      // Accent Fills (Light Carrot on Dark Green)
      expect(getContrastRatio(DARK_THEME.accent, DARK_THEME.accentFg)).toBeGreaterThanOrEqual(4.5);
      // Danger Fills (Bright Tomato on Dark Green)
      expect(getContrastRatio(DARK_THEME.danger, DARK_THEME.dangerFg)).toBeGreaterThanOrEqual(4.5);
      // Success Fills (Kiwi on Dark Green)
      expect(getContrastRatio(DARK_THEME.success, DARK_THEME.successFg)).toBeGreaterThanOrEqual(4.5);
      // Highlight Fills (Sunshine on Dark Green)
      expect(getContrastRatio(DARK_THEME.highlight, DARK_THEME.highlightFg)).toBeGreaterThanOrEqual(4.5);
      // Disabled State Fills
      expect(getContrastRatio(DARK_THEME.disabledBg, DARK_THEME.disabledFg)).toBeGreaterThanOrEqual(4.5);
    });
  });
});

// ============================================================================
// Additional AA guardrails (dedicated a11y pass)
// ============================================================================

const WHITE = '#ffffff';

describe('Extended pairings (both themes)', () => {
  const themes = { light: LIGHT_THEME, dark: DARK_THEME } as const;

  for (const [name, t] of Object.entries(themes)) {
    describe(`${name} theme`, () => {
      it('muted text passes AA on the page background too (not just surface)', () => {
        expect(getContrastRatio(t.textMuted, t.bg)).toBeGreaterThanOrEqual(4.5);
      });

      it('primary-as-text (headings/links) passes AA on bg and surface', () => {
        expect(getContrastRatio(t.primary, t.bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(t.primary, t.surface)).toBeGreaterThanOrEqual(4.5);
      });

      it('danger-as-text (error screens) passes AA on bg and surface', () => {
        expect(getContrastRatio(t.danger, t.bg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(t.danger, t.surface)).toBeGreaterThanOrEqual(4.5);
      });

      it('Sunshine and Kiwi NEVER carry light text: white would fail AA, their fg tokens are dark ink', () => {
        // proof that light text on these fills is illegal
        expect(getContrastRatio(t.highlight, WHITE)).toBeLessThan(4.5);
        expect(getContrastRatio(t.success, WHITE)).toBeLessThan(4.5);
        // and the tokens actually paired with them are dark (near-black ink)
        expect(getContrastRatio(t.highlightFg, WHITE)).toBeGreaterThanOrEqual(10);
        expect(getContrastRatio(t.successFg, WHITE)).toBeGreaterThanOrEqual(10);
        // the real pairings clear AA (redundant with above suites, kept for locality)
        expect(getContrastRatio(t.highlight, t.highlightFg)).toBeGreaterThanOrEqual(4.5);
        expect(getContrastRatio(t.success, t.successFg)).toBeGreaterThanOrEqual(4.5);
      });

      it('focus ring (accent) clears non-text contrast on bg and surface', () => {
        expect(getContrastRatio(t.accent, t.bg)).toBeGreaterThanOrEqual(3.0);
        expect(getContrastRatio(t.accent, t.surface)).toBeGreaterThanOrEqual(3.0);
      });
    });
  }
});
