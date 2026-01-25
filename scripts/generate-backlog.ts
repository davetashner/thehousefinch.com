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

interface Dependency {
  issue_id: string;
  depends_on_id: string;
  type: 'parent' | 'parent-child' | 'blocks';
  created_at: string;
  created_by: string;
}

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
  dependencies?: Dependency[];
}

// Map phase epic IDs to category names
const PHASE_EPICS: Record<string, string> = {
  'thehousefinch.com-oab': 'phase1', // Phase 1: MVP
  'thehousefinch.com-2rc': 'phase2', // Phase 2: Member Portal
  'thehousefinch.com-8si': 'phase3', // Phase 3: CRM & Invoicing
  'thehousefinch.com-1gp': 'phase4', // Phase 4: Integration
  'thehousefinch.com-v7y': 'infrastructure', // Infrastructure & CI/CD
  'thehousefinch.com-ndp': 'adr', // ADRs parent
};

interface PhaseInfo {
  name: string;
  label: string;
  color: string;
  issues: Issue[];
}

const PHASE_CONFIG: Record<string, { label: string; color: string }> = {
  phase1: { label: 'Phase 1: MVP', color: '#dc2626' }, // red
  phase2: { label: 'Phase 2: Member Portal', color: '#9333ea' }, // purple
  phase3: { label: 'Phase 3: CRM & Invoicing', color: '#f97316' }, // orange
  phase4: { label: 'Phase 4: Integration', color: '#14b8a6' }, // teal
  infrastructure: { label: 'Infrastructure & CI/CD', color: '#475569' }, // slate
  adr: { label: 'Architecture Decisions', color: '#6b7280' }, // gray
  other: { label: 'Other', color: '#9ca3af' }, // light gray
};

function categorizeByParent(
  issue: Issue,
  issueMap: Map<string, Issue>,
  visited: Set<string> = new Set()
): string {
  // Prevent infinite loops
  if (visited.has(issue.id)) return 'other';
  visited.add(issue.id);

  // Check if this IS a phase epic
  if (PHASE_EPICS[issue.id]) return PHASE_EPICS[issue.id];

  // Find parent dependency and recurse
  const parentDep = issue.dependencies?.find(
    (d) => d.type === 'parent' || d.type === 'parent-child'
  );
  if (parentDep) {
    const parent = issueMap.get(parentDep.depends_on_id);
    if (parent) return categorizeByParent(parent, issueMap, visited);
  }

  // Fallback: ADR detection by title
  if (issue.title.startsWith('ADR-')) return 'adr';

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

function isBlocked(issue: Issue, issueMap: Map<string, Issue>): boolean {
  if (!issue.dependencies) return false;

  return issue.dependencies.some((dep) => {
    if (dep.type === 'blocks') {
      const blocker = issueMap.get(dep.depends_on_id);
      return blocker && blocker.status === 'open';
    }
    return false;
  });
}

function generatePhaseFiles(
  issues: Issue[],
  outputDir: string,
  issueMap: Map<string, Issue>
): void {
  const categorized: Record<string, Issue[]> = {};

  for (const issue of issues) {
    const category = categorizeByParent(issue, issueMap);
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

function truncateDescription(description: string, maxLength: number = 150): string {
  if (!description) return '';
  // Remove markdown headers and extra whitespace
  const cleaned = description
    .replace(/^#+\s+/gm, '')
    .replace(/\n+/g, ' ')
    .trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

function getPhaseStatus(issues: Issue[]): 'completed' | 'in-progress' | 'not-started' {
  const openCount = issues.filter((i) => i.status === 'open').length;
  const closedCount = issues.filter((i) => i.status === 'closed').length;

  if (openCount === 0 && closedCount > 0) return 'completed';
  if (closedCount > 0) return 'in-progress';
  return 'not-started';
}

function generateHTML(issues: Issue[], outputPath: string): void {
  // Build issue map for lookups
  const issueMap = new Map<string, Issue>();
  for (const issue of issues) {
    issueMap.set(issue.id, issue);
  }

  // Group all issues by category (not just open ones)
  const allByCategory: Record<string, Issue[]> = {};
  for (const issue of issues) {
    const cat = categorizeByParent(issue, issueMap);
    if (!allByCategory[cat]) allByCategory[cat] = [];
    allByCategory[cat].push(issue);
  }

  // Sort issues within each category: open first (by priority), then closed
  for (const cat of Object.keys(allByCategory)) {
    allByCategory[cat].sort((a, b) => {
      // Open before closed
      if (a.status !== b.status) {
        return a.status === 'open' ? -1 : 1;
      }
      // Then by priority (lower number = higher priority)
      return a.priority - b.priority;
    });
  }

  const totalIssues = issues.length;
  const closedIssues = issues.filter((i) => i.status === 'closed').length;
  const openIssues = issues.filter((i) => i.status === 'open').length;
  const completionPercent = Math.round((closedIssues / totalIssues) * 100);

  // Define phase order
  const phaseOrder = ['phase1', 'phase2', 'phase3', 'phase4', 'infrastructure', 'adr', 'other'];

  // Build phases array
  const phases: PhaseInfo[] = phaseOrder
    .filter((cat) => allByCategory[cat]?.length > 0)
    .map((cat) => ({
      name: cat,
      label: PHASE_CONFIG[cat]?.label || cat,
      color: PHASE_CONFIG[cat]?.color || '#9ca3af',
      issues: allByCategory[cat] || [],
    }));

  // Find first in-progress phase for auto-expand
  const firstInProgressPhase = phases.find((p) => getPhaseStatus(p.issues) === 'in-progress')?.name;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/png" href="favicon.png">
  <title>The House Finch - Project Backlog</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500;600;700&family=Open+Sans:wght@400;500;600&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #f8f6f3;
      color: #2c2c2c;
      line-height: 1.6;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem 1.5rem;
    }

    header {
      text-align: center;
      margin-bottom: 2rem;
    }

    h1 {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 2.5rem;
      font-weight: 600;
      color: #2c2c2c;
      margin-bottom: 0.5rem;
    }

    .subtitle {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1.5rem;
    }

    /* Overall Progress */
    .overall-progress {
      background: white;
      border-radius: 12px;
      padding: 1.5rem;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      margin-bottom: 2rem;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .progress-title {
      font-weight: 600;
      font-size: 1.1rem;
    }

    .progress-percent {
      font-size: 1.5rem;
      font-weight: 700;
      color: #c9a227;
    }

    .progress-bar {
      height: 12px;
      background: #e5e5e5;
      border-radius: 6px;
      overflow: hidden;
      margin-bottom: 1rem;
    }

    .progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #c9a227, #dbb534);
      border-radius: 6px;
      transition: width 0.5s ease;
    }

    .stats-row {
      display: flex;
      gap: 2rem;
      justify-content: center;
    }

    .stat {
      text-align: center;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #2c2c2c;
    }

    .stat-value.completed {
      color: #16a34a;
    }

    .stat-value.remaining {
      color: #dc2626;
    }

    .stat-label {
      font-size: 0.8rem;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* Phase Cards */
    .phase-card {
      background: white;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.06);
      margin-bottom: 1rem;
      overflow: hidden;
    }

    .phase-header {
      display: flex;
      align-items: center;
      padding: 1.25rem 1.5rem;
      cursor: pointer;
      border-left: 5px solid currentColor;
      transition: background 0.2s;
    }

    .phase-header:hover {
      background: #fafafa;
    }

    .phase-icon {
      width: 24px;
      height: 24px;
      margin-right: 1rem;
      transition: transform 0.3s;
    }

    .phase-card.expanded .phase-icon {
      transform: rotate(90deg);
    }

    .phase-info {
      flex: 1;
    }

    .phase-title {
      font-family: 'Cormorant Garamond', Georgia, serif;
      font-size: 1.25rem;
      font-weight: 600;
      margin-bottom: 0.25rem;
    }

    .phase-meta {
      display: flex;
      align-items: center;
      gap: 1rem;
      font-size: 0.85rem;
      color: #666;
    }

    .phase-count {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .phase-progress-mini {
      width: 100px;
      height: 6px;
      background: #e5e5e5;
      border-radius: 3px;
      overflow: hidden;
    }

    .phase-progress-mini-fill {
      height: 100%;
      border-radius: 3px;
    }

    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }

    .status-badge.completed {
      background: #dcfce7;
      color: #166534;
    }

    .status-badge.in-progress {
      background: #fef3c7;
      color: #92400e;
    }

    .status-badge.not-started {
      background: #f3f4f6;
      color: #6b7280;
    }

    /* Issue List */
    .issue-list {
      display: none;
      padding: 0 1.5rem 1.5rem;
      border-top: 1px solid #f0f0f0;
    }

    .phase-card.expanded .issue-list {
      display: block;
    }

    .issue-item {
      display: flex;
      align-items: flex-start;
      padding: 1rem 0;
      border-bottom: 1px solid #f5f5f5;
    }

    .issue-item:last-child {
      border-bottom: none;
    }

    .issue-item.closed {
      opacity: 0.6;
    }

    .issue-checkbox {
      width: 20px;
      height: 20px;
      border-radius: 50%;
      border: 2px solid #d1d5db;
      margin-right: 1rem;
      margin-top: 2px;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .issue-item.closed .issue-checkbox {
      background: #16a34a;
      border-color: #16a34a;
    }

    .issue-checkbox svg {
      display: none;
      width: 12px;
      height: 12px;
      color: white;
    }

    .issue-item.closed .issue-checkbox svg {
      display: block;
    }

    .issue-content {
      flex: 1;
      min-width: 0;
    }

    .issue-title-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: 0.25rem;
    }

    .issue-title {
      font-weight: 500;
      color: #2c2c2c;
    }

    .issue-item.closed .issue-title {
      text-decoration: line-through;
      color: #666;
    }

    .blocked-badge {
      padding: 0.125rem 0.5rem;
      background: #fee2e2;
      color: #dc2626;
      font-size: 0.7rem;
      font-weight: 600;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .epic-badge {
      padding: 0.125rem 0.5rem;
      background: #e0e7ff;
      color: #4338ca;
      font-size: 0.7rem;
      font-weight: 600;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .issue-description {
      font-size: 0.85rem;
      color: #666;
      line-height: 1.5;
    }

    /* Footer */
    footer {
      text-align: center;
      padding: 2rem 0;
      color: #999;
      font-size: 0.85rem;
    }

    footer a {
      color: #c9a227;
      text-decoration: none;
    }

    footer a:hover {
      text-decoration: underline;
    }

    /* Responsive */
    @media (max-width: 600px) {
      h1 {
        font-size: 1.75rem;
      }

      .stats-row {
        gap: 1rem;
      }

      .stat-value {
        font-size: 1.5rem;
      }

      .phase-header {
        padding: 1rem;
      }

      .phase-title {
        font-size: 1.1rem;
      }

      .phase-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .issue-list {
        padding: 0 1rem 1rem;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>The House Finch</h1>
      <p class="subtitle">Project Backlog &bull; Updated ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
    </header>

    <div class="overall-progress">
      <div class="progress-header">
        <span class="progress-title">Overall Progress</span>
        <span class="progress-percent">${completionPercent}%</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${completionPercent}%"></div>
      </div>
      <div class="stats-row">
        <div class="stat">
          <div class="stat-value completed">${closedIssues}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat">
          <div class="stat-value remaining">${openIssues}</div>
          <div class="stat-label">Remaining</div>
        </div>
        <div class="stat">
          <div class="stat-value">${totalIssues}</div>
          <div class="stat-label">Total</div>
        </div>
      </div>
    </div>

${phases
  .map((phase) => {
    const phaseClosed = phase.issues.filter((i) => i.status === 'closed').length;
    const phaseTotal = phase.issues.length;
    const phasePercent = phaseTotal > 0 ? Math.round((phaseClosed / phaseTotal) * 100) : 0;
    const status = getPhaseStatus(phase.issues);
    const isExpanded = phase.name === firstInProgressPhase;

    return `    <div class="phase-card${isExpanded ? ' expanded' : ''}" data-phase="${phase.name}">
      <div class="phase-header" style="color: ${phase.color}" onclick="togglePhase('${phase.name}')">
        <svg class="phase-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"></polyline>
        </svg>
        <div class="phase-info">
          <div class="phase-title">${escapeHtml(phase.label)}</div>
          <div class="phase-meta">
            <span class="phase-count">${phaseClosed}/${phaseTotal} completed</span>
            <div class="phase-progress-mini">
              <div class="phase-progress-mini-fill" style="width: ${phasePercent}%; background: ${phase.color}"></div>
            </div>
          </div>
        </div>
        <span class="status-badge ${status}">${status.replace('-', ' ')}</span>
      </div>
      <div class="issue-list">
${phase.issues
  .map((issue) => {
    const blocked = isBlocked(issue, issueMap);
    const isEpic = issue.issue_type === 'epic';
    return `        <div class="issue-item${issue.status === 'closed' ? ' closed' : ''}">
          <div class="issue-checkbox">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </div>
          <div class="issue-content">
            <div class="issue-title-row">
              <span class="issue-title">${escapeHtml(issue.title)}</span>
              ${isEpic ? '<span class="epic-badge">Epic</span>' : ''}
              ${blocked && issue.status === 'open' ? '<span class="blocked-badge">Blocked</span>' : ''}
            </div>
            <div class="issue-description">${escapeHtml(truncateDescription(issue.description))}</div>
          </div>
        </div>`;
  })
  .join('\n')}
      </div>
    </div>`;
  })
  .join('\n\n')}

    <footer>
      <p>Data from project backlog &bull; <a href="https://github.com/davetashner/thehousefinch.com">View Repository</a></p>
    </footer>
  </div>

  <script>
    function togglePhase(phaseName) {
      const card = document.querySelector('[data-phase="' + phaseName + '"]');
      if (card) {
        card.classList.toggle('expanded');
      }
    }
  </script>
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

// Build issue map for categorization
const issueMap = new Map<string, Issue>();
for (const issue of issues) {
  issueMap.set(issue.id, issue);
}

console.log('\nGenerating phase files...');
generatePhaseFiles(issues, outputDir, issueMap);

console.log('\nGenerating HTML visualization...');
generateHTML(issues, path.join(outputDir, 'index.html'));
console.log('  index.html generated');

// Copy favicon
const faviconSrc = path.join(rootDir, 'public', 'favicon.png');
const faviconDest = path.join(outputDir, 'favicon.png');
fs.copyFileSync(faviconSrc, faviconDest);
console.log('  favicon.png copied');

console.log('\nDone!');
