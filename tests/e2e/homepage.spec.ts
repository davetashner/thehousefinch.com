import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Homepage', () => {
  test('should display the homepage', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    // Check for main heading
    await expect(
      page.getByRole('heading', { name: 'Professional Home Organization' })
    ).toBeVisible();

    // Check page title
    await expect(page).toHaveTitle(/The House Finch/);
  });

  test('should have navigation', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    // Check for navigation
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Check for logo link
    await expect(page.getByRole('link', { name: 'The House Finch - Home' })).toBeVisible();
  });

  test('should have no accessibility violations', async ({ page }) => {
    // Navigate to index.html explicitly since CloudFront doesn't auto-serve index.html for subdirectories
    await page.goto('./index.html');

    const accessibilityResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityResults.violations).toEqual([]);
  });
});
