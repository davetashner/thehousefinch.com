/**
 * Compare screenshots between Squarespace baseline and Astro implementation
 *
 * Generates an HTML report showing side-by-side comparisons
 *
 * Usage: npx tsx scripts/compare-screenshots.ts
 */
import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BASELINE_DIR = path.join(__dirname, '../assets/extracted/screenshots');
const ASTRO_DIR = path.join(__dirname, '../tests/e2e/visual-regression.spec.ts-snapshots');
const OUTPUT_FILE = path.join(__dirname, '../playwright-report/visual-comparison.html');

interface Comparison {
  name: string;
  viewport: string;
  baselinePath: string | null;
  astroPath: string | null;
  baselineExists: boolean;
  astroExists: boolean;
}

function findComparisons(): Comparison[] {
  const comparisons: Comparison[] = [];

  // Check what baselines exist
  const viewports = ['desktop', 'mobile'];
  const pages = [
    'home',
    'about',
    'meet-the-team',
    'process',
    'pricing',
    'membership',
    'social',
    'blog',
    'giftcards',
    'contact',
  ];

  for (const viewport of viewports) {
    for (const page of pages) {
      const baselineFile = `${page}-${viewport}.png`;
      const baselinePath = path.join(BASELINE_DIR, viewport, baselineFile);

      // Playwright uses different naming convention
      const astroFile = `${page}-${viewport}-chromium-darwin.png`;
      const astroPath = path.join(ASTRO_DIR, astroFile);

      comparisons.push({
        name: page,
        viewport,
        baselinePath: fs.existsSync(baselinePath) ? baselinePath : null,
        astroPath: fs.existsSync(astroPath) ? astroPath : null,
        baselineExists: fs.existsSync(baselinePath),
        astroExists: fs.existsSync(astroPath),
      });
    }
  }

  return comparisons;
}

function generateHTML(comparisons: Comparison[]): string {
  const rows = comparisons
    .map((comp) => {
      const baselineImg = comp.baselineExists
        ? `<img src="file://${comp.baselinePath}" alt="Squarespace baseline" loading="lazy" />`
        : '<div class="placeholder">Not captured</div>';

      const astroImg = comp.astroExists
        ? `<img src="file://${comp.astroPath}" alt="Astro implementation" loading="lazy" />`
        : '<div class="placeholder">Not implemented</div>';

      const statusClass = comp.astroExists ? 'implemented' : 'pending';

      return `
      <tr class="${statusClass}">
        <td class="page-name">
          <strong>${comp.name}</strong>
          <span class="viewport">${comp.viewport}</span>
        </td>
        <td class="screenshot baseline">${baselineImg}</td>
        <td class="screenshot astro">${astroImg}</td>
      </tr>
    `;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Visual Comparison: Squarespace vs Astro</title>
  <style>
    * {
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      margin: 0;
      padding: 20px;
      background: #f5f5f5;
    }

    h1 {
      text-align: center;
      color: #1a1a2e;
    }

    .summary {
      text-align: center;
      margin-bottom: 20px;
      color: #666;
    }

    .legend {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-bottom: 20px;
    }

    .legend span {
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 14px;
    }

    .legend .implemented {
      background: #d4edda;
      color: #155724;
    }

    .legend .pending {
      background: #fff3cd;
      color: #856404;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }

    th, td {
      padding: 12px;
      border: 1px solid #ddd;
      text-align: center;
      vertical-align: top;
    }

    th {
      background: #1a1a2e;
      color: white;
      position: sticky;
      top: 0;
    }

    .page-name {
      width: 150px;
      text-align: left;
    }

    .page-name .viewport {
      display: block;
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }

    .screenshot {
      width: 45%;
    }

    .screenshot img {
      max-width: 100%;
      height: auto;
      border: 1px solid #ddd;
    }

    .placeholder {
      padding: 40px;
      background: #f0f0f0;
      color: #999;
      font-style: italic;
    }

    tr.implemented {
      background: #f8fff8;
    }

    tr.pending {
      background: #fffef8;
    }

    tr:hover {
      background: #f0f0f0;
    }
  </style>
</head>
<body>
  <h1>Visual Comparison: Squarespace vs Astro</h1>

  <div class="summary">
    Generated: ${new Date().toLocaleString()}
  </div>

  <div class="legend">
    <span class="implemented">Implemented</span>
    <span class="pending">Pending</span>
  </div>

  <table>
    <thead>
      <tr>
        <th>Page</th>
        <th>Squarespace (Baseline)</th>
        <th>Astro (New)</th>
      </tr>
    </thead>
    <tbody>
      ${rows}
    </tbody>
  </table>
</body>
</html>`;
}

async function main(): Promise<void> {
  console.log('Generating visual comparison report...\n');

  const comparisons = findComparisons();

  const implemented = comparisons.filter((c) => c.astroExists).length;
  const total = comparisons.length;

  console.log(`Found ${total} page/viewport combinations`);
  console.log(`  - Implemented: ${implemented}`);
  console.log(`  - Pending: ${total - implemented}\n`);

  // Ensure output directory exists
  fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });

  const html = generateHTML(comparisons);
  fs.writeFileSync(OUTPUT_FILE, html);

  console.log(`Report generated: ${OUTPUT_FILE}`);
  console.log('\nOpen in browser to view side-by-side comparisons.');
}

main().catch(console.error);
