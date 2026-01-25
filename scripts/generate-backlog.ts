#!/usr/bin/env npx ts-node
/**
 * Generate backlog views and GitHub Pages visualization from .beads/issues.jsonl
 *
 * Usage: npx ts-node scripts/generate-backlog.ts
 */

import * as fs from 'fs';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Issue {
  id: string;
  title: string;
  description: string;
  status: 'open' | 'closed';
  priority: number;
  issue_type: string;
  owner?: string;
  created_at: string;
  updated_at: string;
  created_by?: string;
  closed_at?: string;
  close_reason?: string;
}

interface Phase {
  name: string;
  description: string;
  keywords: string[];
}

const phases: Phase[] = [
  {
    name: 'phase1',
    description: 'Phase 1: MVP - Website + Basic Scheduling',
    keywords: ['Phase 1', 'Gift Cards', 'Cal.com', 'newsletter', 'analytics', 'DNS', 'domain'],
  },
  {
    name: 'phase2',
    description: 'Phase 2: Member Portal',
    keywords: ['Phase 2', 'member', 'authentication', 'dashboard', 'hour tracking', 'self-booking'],
  },
  {
    name: 'phase3',
    description: 'Phase 3: CRM & Invoicing',
    keywords: ['Phase 3', 'CRM', 'invoic', 'admin dashboard'],
  },
  {
    name: 'phase4',
    description: 'Phase 4: Integration',
    keywords: [
      'Phase 4',
      'Connectteams',
      'integration',
      'appointment notification',
      'reminder email',
    ],
  },
  {
    name: 'infrastructure',
    description: 'Infrastructure & CI/CD',
    keywords: [
      'CI',
      'CD',
      'AWS',
      'CloudFormation',
      'pipeline',
      'security scan',
      'coverage',
      'deploy',
    ],
  },
  {
    name: 'adr',
    description: 'Architecture Decision Records',
    keywords: ['ADR-'],
  },
];

function categorizeIssue(issue: Issue): string {
  const searchText = `${issue.title} ${issue.description}`.toLowerCase();

  for (const phase of phases) {
    for (const keyword of phase.keywords) {
      if (searchText.includes(keyword.toLowerCase())) {
        return phase.name;
      }
    }
  }

  return 'other';
}

function loadIssues(filePath: string): Issue[] {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content
    .trim()
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => JSON.parse(line) as Issue);
}

function generatePhaseFiles(issues: Issue[], outputDir: string): void {
  const categorized: Record<string, Issue[]> = {};

  for (const issue of issues) {
    const category = categorizeIssue(issue);
    if (!categorized[category]) {
      categorized[category] = [];
    }
    categorized[category].push(issue);
  }

  // Write phase files
  for (const [category, categoryIssues] of Object.entries(categorized)) {
    const filePath = path.join(outputDir, `${category}.json`);
    fs.writeFileSync(filePath, JSON.stringify(categoryIssues, null, 2));
    console.log(`  ${category}.json: ${categoryIssues.length} issues`);
  }

  // Write summary
  const summary = {
    generated: new Date().toISOString(),
    total: issues.length,
    open: issues.filter((i) => i.status === 'open').length,
    closed: issues.filter((i) => i.status === 'closed').length,
    categories: Object.fromEntries(
      Object.entries(categorized).map(([cat, iss]) => [
        cat,
        { total: iss.length, open: iss.filter((i) => i.status === 'open').length },
      ])
    ),
  };
  fs.writeFileSync(path.join(outputDir, 'summary.json'), JSON.stringify(summary, null, 2));
}

function generateHTML(issues: Issue[], outputPath: string): void {
  const open = issues.filter((i) => i.status === 'open');
  const closed = issues.filter((i) => i.status === 'closed');

  // Group open issues by category
  const openByCategory: Record<string, Issue[]> = {};
  for (const issue of open) {
    const cat = categorizeIssue(issue);
    if (!openByCategory[cat]) openByCategory[cat] = [];
    openByCategory[cat].push(issue);
  }

  const phaseLabels: Record<string, string> = {
    phase1: 'Phase 1: MVP',
    phase2: 'Phase 2: Member Portal',
    phase3: 'Phase 3: CRM & Invoicing',
    phase4: 'Phase 4: Integration',
    infrastructure: 'Infrastructure',
    adr: 'ADRs',
    other: 'Other',
  };

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="favicon.png">
  <title>The House Finch - Project Backlog</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f5f5f5;
      padding: 2rem;
      color: #333;
    }
    h1 { margin-bottom: 0.5rem; color: #2c3e50; }
    .subtitle { color: #666; margin-bottom: 2rem; }
    .stats {
      display: flex;
      gap: 2rem;
      margin-bottom: 2rem;
    }
    .stat {
      background: white;
      padding: 1rem 1.5rem;
      border-radius: 8px;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .stat-value { font-size: 2rem; font-weight: bold; color: #3498db; }
    .stat-label { color: #666; font-size: 0.875rem; }
    .stat.closed .stat-value { color: #27ae60; }
    .columns {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }
    .column {
      background: white;
      border-radius: 8px;
      padding: 1rem;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
    }
    .column h2 {
      font-size: 1rem;
      color: #666;
      border-bottom: 2px solid #eee;
      padding-bottom: 0.5rem;
      margin-bottom: 1rem;
    }
    .column h2 span {
      background: #eee;
      padding: 0.125rem 0.5rem;
      border-radius: 10px;
      font-size: 0.75rem;
      margin-left: 0.5rem;
    }
    .issue {
      background: #f9f9f9;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 0.5rem;
      border-left: 3px solid #3498db;
    }
    .issue-title { font-weight: 500; font-size: 0.875rem; }
    .issue-id { color: #999; font-size: 0.75rem; margin-top: 0.25rem; }
    .phase1 .issue { border-left-color: #e74c3c; }
    .phase2 .issue { border-left-color: #9b59b6; }
    .phase3 .issue { border-left-color: #f39c12; }
    .phase4 .issue { border-left-color: #1abc9c; }
    .infrastructure .issue { border-left-color: #34495e; }
    .adr .issue { border-left-color: #95a5a6; }
    footer {
      margin-top: 2rem;
      text-align: center;
      color: #999;
      font-size: 0.875rem;
    }
  </style>
</head>
<body>
  <h1>The House Finch - Project Backlog</h1>
  <p class="subtitle">Generated ${new Date().toLocaleDateString()}</p>

  <div class="stats">
    <div class="stat">
      <div class="stat-value">${open.length}</div>
      <div class="stat-label">Open</div>
    </div>
    <div class="stat closed">
      <div class="stat-value">${closed.length}</div>
      <div class="stat-label">Closed</div>
    </div>
    <div class="stat">
      <div class="stat-value">${Math.round((closed.length / issues.length) * 100)}%</div>
      <div class="stat-label">Complete</div>
    </div>
  </div>

  <div class="columns">
    ${Object.entries(openByCategory)
      .sort(([a], [b]) => {
        const order = ['phase1', 'phase2', 'phase3', 'phase4', 'infrastructure', 'adr', 'other'];
        return order.indexOf(a) - order.indexOf(b);
      })
      .map(
        ([cat, catIssues]) => `
    <div class="column ${cat}">
      <h2>${phaseLabels[cat] || cat}<span>${catIssues.length}</span></h2>
      ${catIssues.map((issue) => `<div class="issue"><div class="issue-title">${escapeHtml(issue.title)}</div><div class="issue-id">${issue.id}</div></div>`).join('\n      ')}
    </div>`
      )
      .join('\n')}
  </div>

  <footer>
    <p>Data from .beads/issues.jsonl | <a href="https://github.com/davetashner/thehousefinch.com">View Repository</a></p>
  </footer>
</body>
</html>`;

  fs.writeFileSync(outputPath, html);
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Main
const rootDir = path.resolve(__dirname, '..');
const issuesPath = path.join(rootDir, '.beads', 'issues.jsonl');
const outputDir = path.join(rootDir, 'docs', 'backlog');

console.log('Loading issues from', issuesPath);
const issues = loadIssues(issuesPath);
console.log(
  `Found ${issues.length} issues (${issues.filter((i) => i.status === 'open').length} open)`
);

console.log('\nGenerating phase files...');
generatePhaseFiles(issues, outputDir);

console.log('\nGenerating HTML visualization...');
generateHTML(issues, path.join(outputDir, 'index.html'));
console.log('  index.html generated');

// Copy favicon
const faviconSrc = path.join(rootDir, 'public', 'favicon.png');
const faviconDest = path.join(outputDir, 'favicon.png');
fs.copyFileSync(faviconSrc, faviconDest);
console.log('  favicon.png copied');

console.log('\nDone!');
