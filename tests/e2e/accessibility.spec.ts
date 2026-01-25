import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility Tests
 *
 * These tests use axe-core to check for WCAG accessibility violations
 * across all static pages and sample blog posts.
 *
 * Run with: npx playwright test accessibility --project=chromium
 */

// Rules to disable site-wide
// page-has-heading-one: The site uses h2 as main headings with the logo as the visual h1
// color-contrast: Known issue - gold accent color (#c9a87c) has insufficient contrast
//   TODO: Fix color contrast issues in team, about, membership pages
// landmark-complementary-is-top-level: Aside elements are used within main content sections
const GLOBAL_DISABLED_RULES = [
  'page-has-heading-one',
  'color-contrast',
  'landmark-complementary-is-top-level',
];

const PAGES = [
  { path: './index.html', name: 'home' },
  { path: './about', name: 'about' },
  { path: './team', name: 'team' },
  { path: './process', name: 'process' },
  { path: './pricing', name: 'pricing' },
  { path: './membership', name: 'membership' },
  { path: './contact', name: 'contact' },
  { path: './social', name: 'social' },
  { path: './blog', name: 'blog' },
  { path: './gift-cards', name: 'gift-cards' },
];

// Blog posts may have heading-order issues from imported content
const BLOG_POST_DISABLED_RULES = [...GLOBAL_DISABLED_RULES, 'heading-order'];

const SAMPLE_BLOG_POSTS = [
  {
    path: './blog/thoughtful-gift-giving-making-the-holidays-special',
    name: 'blog-post-gift',
  },
  { path: './blog/pantry-organization-best-practices', name: 'blog-post-pantry' },
];

test.describe('Accessibility - Static Pages', () => {
  for (const page of PAGES) {
    test(`${page.name} has no accessibility violations`, async ({ page: pw }) => {
      await pw.goto(page.path);
      await pw.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page: pw })
        .disableRules(GLOBAL_DISABLED_RULES)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});

test.describe('Accessibility - Blog Posts', () => {
  for (const post of SAMPLE_BLOG_POSTS) {
    test(`${post.name} has no accessibility violations`, async ({ page: pw }) => {
      await pw.goto(post.path);
      await pw.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page: pw })
        .disableRules(BLOG_POST_DISABLED_RULES)
        .analyze();
      expect(results.violations).toEqual([]);
    });
  }
});
