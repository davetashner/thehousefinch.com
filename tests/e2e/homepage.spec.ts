import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Homepage', () => {
  test('should display the homepage', async ({ page }) => {
    // Use '.' instead of '/' to correctly resolve relative to baseURL with subdirectory paths (e.g., /pr-29/)
    await page.goto('.');

    // Check for main heading
    await expect(
      page.getByRole('heading', { name: 'Professional Home Organization' })
    ).toBeVisible();

    // Check page title
    await expect(page).toHaveTitle(/The House Finch/);
  });

  test('should have navigation', async ({ page }) => {
    // Use '.' instead of '/' to correctly resolve relative to baseURL with subdirectory paths
    await page.goto('.');

    // Check for navigation
    const nav = page.locator('nav');
    await expect(nav).toBeVisible();

    // Check for logo link
    await expect(page.getByRole('link', { name: 'The House Finch - Home' })).toBeVisible();
  });

  test('should have no accessibility violations', async ({ page }) => {
    // Use '.' instead of '/' to correctly resolve relative to baseURL with subdirectory paths
    await page.goto('.');

    const accessibilityResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityResults.violations).toEqual([]);
  });
});
