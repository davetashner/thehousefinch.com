/* eslint-disable no-console */
/**
 * Capture baseline screenshots from live Squarespace site
 * These serve as visual evidence of current state for regression testing
 *
 * Usage: npx tsx scripts/capture-baseline-screenshots.ts
 */
import { chromium, type Browser, type Page } from 'playwright';
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASE_URL = 'https://thehousefinch.com';
const OUTPUT_DIR = path.join(__dirname, '../assets/extracted/screenshots');

const PAGES = [
  { path: '/', name: 'home' },
  { path: '/about', name: 'about' },
  { path: '/meet-the-team', name: 'meet-the-team' },
  { path: '/process', name: 'process' },
  { path: '/pricing', name: 'pricing' },
  { path: '/membership', name: 'membership' },
  { path: '/social', name: 'social' },
  { path: '/blog', name: 'blog' },
  { path: '/giftcards', name: 'giftcards' },
  { path: '/contact', name: 'contact' },
];

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
];

async function captureScreenshot(
  page: Page,
  pageName: string,
  viewportName: string
): Promise<void> {
  const filename = `${pageName}-${viewportName}.png`;
  const filepath = path.join(OUTPUT_DIR, viewportName, filename);

  await page.screenshot({
    path: filepath,
    fullPage: true,
  });

  console.log(`  ✓ ${filename}`);
}

async function main(): Promise<void> {
  // Create output directories
  for (const viewport of VIEWPORTS) {
    const dir = path.join(OUTPUT_DIR, viewport.name);
    fs.mkdirSync(dir, { recursive: true });
  }

  console.log('Launching browser...');
  const browser: Browser = await chromium.launch();

  try {
    for (const viewport of VIEWPORTS) {
      console.log(`\nCapturing ${viewport.name} (${viewport.width}x${viewport.height}):`);

      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
      });
      const page = await context.newPage();

      for (const pageInfo of PAGES) {
        const url = `${BASE_URL}${pageInfo.path}`;
        try {
          await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
          // Wait for page to settle
          await page.waitForTimeout(2000);
          await captureScreenshot(page, pageInfo.name, viewport.name);
        } catch {
          console.log(`  ⚠ ${pageInfo.name}-${viewport.name}.png (retry with longer timeout)`);
          await page.goto(url, { waitUntil: 'load', timeout: 60000 });
          await page.waitForTimeout(3000);
          await captureScreenshot(page, pageInfo.name, viewport.name);
        }
      }

      await context.close();
    }

    // Create manifest
    const manifest = {
      captured_at: new Date().toISOString(),
      source: BASE_URL,
      viewports: VIEWPORTS,
      pages: PAGES,
      files: VIEWPORTS.flatMap(v =>
        PAGES.map(p => `${v.name}/${p.name}-${v.name}.png`)
      ),
    };

    fs.writeFileSync(
      path.join(OUTPUT_DIR, 'manifest.json'),
      JSON.stringify(manifest, null, 2)
    );

    console.log(`\n✓ Captured ${PAGES.length * VIEWPORTS.length} screenshots`);
    console.log(`  Manifest: ${path.join(OUTPUT_DIR, 'manifest.json')}`);

  } finally {
    await browser.close();
  }
}

main().catch(console.error);
