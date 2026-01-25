#!/usr/bin/env npx tsx
/**
 * Inspect production site using Playwright.
 * Takes screenshots and checks for console errors.
 *
 * Usage: npx tsx scripts/inspect-production.ts
 */

import { chromium } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';

const PROD_URL = 'https://d1xo0mwkpss7h6.cloudfront.net';
const OUTPUT_DIR = '/tmp/prod-inspection';

const PAGES = [
  ['/', 'home'],
  ['/about', 'about'],
  ['/process', 'process'],
  ['/pricing', 'pricing'],
  ['/membership', 'membership'],
  ['/gift-cards', 'gift-cards'],
  ['/contact', 'contact'],
  ['/blog', 'blog'],
  ['/social', 'social'],
] as const;

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  const consoleErrors: string[] = [];

  const browser = await chromium.launch({ headless: true });

  console.log(`Inspecting ${PROD_URL}`);
  console.log(`Output: ${OUTPUT_DIR}`);
  console.log('-'.repeat(50));

  // Desktop viewport
  const desktopContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
  });
  const desktopPage = await desktopContext.newPage();

  desktopPage.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(`[error] ${msg.text()}`);
    }
  });

  for (const [pagePath, name] of PAGES) {
    const url = `${PROD_URL}${pagePath}`;
    console.log(`📸 ${name}: ${url}`);

    try {
      await desktopPage.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await desktopPage.waitForLoadState('networkidle');

      const screenshotPath = path.join(OUTPUT_DIR, `${name}-desktop.png`);
      await desktopPage.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`   ✓ Saved ${screenshotPath}`);
    } catch (e) {
      console.log(`   ✗ Error: ${e}`);
    }
  }

  await desktopContext.close();

  // Mobile viewport
  console.log('\n📱 Mobile screenshots...');
  const mobileContext = await browser.newContext({
    viewport: { width: 375, height: 667 },
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
  });
  const mobilePage = await mobileContext.newPage();

  for (const [pagePath, name] of PAGES.slice(0, 4)) {
    const url = `${PROD_URL}${pagePath}`;
    console.log(`📸 ${name} (mobile): ${url}`);

    try {
      await mobilePage.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
      await mobilePage.waitForLoadState('networkidle');

      const screenshotPath = path.join(OUTPUT_DIR, `${name}-mobile.png`);
      await mobilePage.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`   ✓ Saved ${screenshotPath}`);
    } catch (e) {
      console.log(`   ✗ Error: ${e}`);
    }
  }

  await mobileContext.close();
  await browser.close();

  console.log('\n' + '='.repeat(50));
  if (consoleErrors.length > 0) {
    console.log(`⚠️  Console errors found (${consoleErrors.length}):`);
    for (const err of consoleErrors) {
      console.log(`   ${err}`);
    }
  } else {
    console.log('✅ No console errors detected');
  }

  console.log(`\n📁 Screenshots saved to: ${OUTPUT_DIR}`);
  console.log('   View with: open /tmp/prod-inspection/');
}

main().catch(console.error);
