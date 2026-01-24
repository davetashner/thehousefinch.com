import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Homepage', () => {
  test('should display the homepage', async ({ page }) => {
    await page.goto('/');

    // Check for main heading
    await expect(page.locator('h1')).toContainText('The House Finch');

    // Check page title
    await expect(page).toHaveTitle(/The House Finch/);
  });

  test('should have navigation', async ({ page }) => {
    await page.goto('/');

    // Check for navigation
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Check for home link
    await expect(nav.locator('a[href="/"]')).toBeVisible();
  });

  test('should have no accessibility violations', async ({ page }) => {
    await page.goto('/');

    const accessibilityResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityResults.violations).toEqual([]);
  });
});
