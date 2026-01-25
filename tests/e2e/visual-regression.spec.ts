import { test, expect } from '@playwright/test';

/**
 * Visual Regression Tests
 *
 * These tests compare the Astro site against baseline screenshots.
 * They serve to:
 *
 * 1. Document the visual state of the site
 * 2. Catch unintended regressions during development
 * 3. Provide visual diffs for review
 *
 * Run with: npx playwright test visual-regression
 * Update snapshots with: npx playwright test visual-regression --update-snapshots
 *
 * NOTE: These tests are skipped on PR staging deployments because the base path
 * differs (/pr-N/ vs /) which causes false positives. Run against production only.
 */

// Skip visual regression tests on PR staging deployments (base path differs)
const isStaging = process.env.PLAYWRIGHT_BASE_URL?.includes('/pr-');
test.skip(() => isStaging, 'Skipping visual regression on staging (base path differs)');

// Use relative paths with explicit index.html for home since CloudFront doesn't auto-serve index.html for subdirectories
const PAGES = [
  { path: './index.html', name: 'home' },
  { path: './about', name: 'about' },
  { path: './team', name: 'meet-the-team' },
  { path: './process', name: 'process' },
  { path: './pricing', name: 'pricing' },
  { path: './membership', name: 'membership' },
  { path: './contact', name: 'contact' },
  { path: './social', name: 'social' },
  { path: './blog', name: 'blog' },
  { path: './gift-cards', name: 'gift-cards' },
];

test.describe('Visual Regression', () => {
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
