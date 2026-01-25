import { test, expect } from '@playwright/test';

/**
 * Visual Regression Tests
 *
 * These tests compare the Astro site against baseline screenshots from the
 * original Squarespace site. Since we're rebuilding from scratch with a different
 * framework, we expect significant differences. These tests serve to:
 *
 * 1. Document the visual state of the new site
 * 2. Catch unintended regressions during development
 * 3. Provide visual diffs for review
 *
 * Run with: npx playwright test visual-regression
 * Update snapshots with: npx playwright test visual-regression --update-snapshots
 *
 * Note: These tests are skipped in CI since baseline snapshots need to be
 * generated locally first. Run locally and commit snapshots to enable in CI.
 */

// Use relative paths with explicit index.html for home since CloudFront doesn't auto-serve index.html for subdirectories
const PAGES = [
  { path: './index.html', name: 'home' },
  { path: './about', name: 'about' },
  { path: './team', name: 'meet-the-team' },
  { path: './process', name: 'process' },
  { path: './pricing', name: 'pricing' },
  { path: './membership', name: 'membership' },
  { path: './contact', name: 'contact' },
  // Add more pages as they are built
  // { path: './social', name: 'social' },
  // { path: './blog', name: 'blog' },
  // { path: './gift-cards', name: 'giftcards' },
];

// Skip visual regression tests in CI - they require baseline snapshots to be committed first
// Run locally with: npx playwright test visual-regression --update-snapshots
test.describe('Visual Regression', () => {
  test.skip(!!process.env.CI, 'Visual regression tests skipped in CI - no baseline snapshots');
  test.describe('Desktop', () => {
    test.use({ viewport: { width: 1440, height: 900 } });

    for (const page of PAGES) {
      test(`${page.name} page matches snapshot`, async ({ page: playwrightPage }) => {
        await playwrightPage.goto(page.path);
        await playwrightPage.waitForLoadState('networkidle');

        // Wait for fonts to load
        await playwrightPage.evaluate(() => document.fonts.ready);

        await expect(playwrightPage).toHaveScreenshot(`${page.name}-desktop.png`, {
          fullPage: true,
          maxDiffPixelRatio: 0.01, // Allow 1% difference for anti-aliasing
        });
      });
    }
  });

  test.describe('Mobile', () => {
    test.use({ viewport: { width: 375, height: 812 } });

    for (const page of PAGES) {
      test(`${page.name} page matches snapshot`, async ({ page: playwrightPage }) => {
        await playwrightPage.goto(page.path);
        await playwrightPage.waitForLoadState('networkidle');

        // Wait for fonts to load
        await playwrightPage.evaluate(() => document.fonts.ready);

        await expect(playwrightPage).toHaveScreenshot(`${page.name}-mobile.png`, {
          fullPage: true,
          maxDiffPixelRatio: 0.01,
        });
      });
    }
  });
});
