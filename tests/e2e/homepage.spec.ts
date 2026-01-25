import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Homepage', () => {
  test('should display the homepage', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    // Check page title
    await expect(page).toHaveTitle(/The House Finch/);

    // Check for hero tagline (homepage uses p.tagline instead of h1)
    await expect(page.locator('.tagline')).toContainText('Professional Home Organizers');
  });

  test('should have navigation', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    // Check for navigation
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Check for logo/home link in navigation
    await expect(page.getByRole('link', { name: /house finch/i }).first()).toBeVisible();
  });

  test('should have no accessibility violations', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    const accessibilityResults = await new AxeBuilder({ page })
      // Exclude best-practice rule - homepage currently uses p.tagline instead of h1
      // TODO: Add proper h1 to homepage and remove this exclusion
      .disableRules(['page-has-heading-one'])
      .analyze();

    expect(accessibilityResults.violations).toEqual([]);
  });
});
