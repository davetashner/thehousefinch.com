#!/usr/bin/env npx tsx
/**
 * Sync GitHub Issues (with client-request label) into local tracking
 *
 * This script fetches GitHub issues labeled "client-request" and outputs them
 * in a format compatible with the beads backlog system.
 *
 * Usage:
 *   npx tsx scripts/sync-github-issues.ts
 *   npx tsx scripts/sync-github-issues.ts --dry-run
 *   npx tsx scripts/sync-github-issues.ts --output=json
 *
 * Environment:
 *   GITHUB_TOKEN - GitHub PAT with repo scope (or uses gh CLI auth)
 *   GITHUB_REPO  - Repository in owner/repo format (default: from git remote)
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface GitHubIssue {
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  labels: Array<{ name: string }>;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  html_url: string;
  user: {
    login: string;
  };
}

interface SyncedIssue {
  github_number: number;
  github_url: string;
  title: string;
  description: string;
  status: 'open' | 'closed';
  priority: 'normal' | 'high';
  source: 'client-request';
  created_at: string;
  updated_at: string;
  closed_at: string | null;
  submitter_email?: string;
}

const LABEL = 'client-request';
const HIGH_PRIORITY_LABEL = 'high-priority';

function getGitHubRepo(): string {
  // Try environment variable first
  if (process.env.GITHUB_REPO) {
    return process.env.GITHUB_REPO;
  }

  // Try to get from git remote
  try {
    const remoteUrl = execSync('git remote get-url origin', { encoding: 'utf-8' }).trim();
    // Handle both HTTPS and SSH URLs
    const match = remoteUrl.match(/github\.com[:/]([^/]+\/[^/.]+)/);
    if (match) {
      return match[1].replace(/\.git$/, '');
    }
  } catch {
    // Ignore errors
  }

  throw new Error('Could not determine GitHub repo. Set GITHUB_REPO environment variable.');
}

async function fetchGitHubIssues(repo: string, label: string): Promise<GitHubIssue[]> {
  const token = process.env.GITHUB_TOKEN;

  // Try using gh CLI if no token
  if (!token) {
    console.log('No GITHUB_TOKEN found, trying gh CLI...');
    try {
      const result = execSync(
        `gh issue list --repo ${repo} --label "${label}" --state all --json number,title,body,state,labels,createdAt,updatedAt,closedAt,url,author --limit 100`,
        { encoding: 'utf-8' }
      );
      const issues = JSON.parse(result);
      // Transform gh CLI output to match GitHub API format
      return issues.map((issue: Record<string, unknown>) => ({
        number: issue.number,
        title: issue.title,
        body: issue.body,
        state: issue.state,
        labels: (issue.labels as Array<{ name: string }>) || [],
        created_at: issue.createdAt,
        updated_at: issue.updatedAt,
        closed_at: issue.closedAt,
        html_url: issue.url,
        user: { login: (issue.author as { login: string })?.login || 'unknown' },
      }));
    } catch (error) {
      throw new Error(
        'Failed to fetch issues via gh CLI. Either set GITHUB_TOKEN or authenticate with `gh auth login`.'
      );
    }
  }

  // Use GitHub API directly
  const allIssues: GitHubIssue[] = [];
  let page = 1;
  const perPage = 100;

  while (true) {
    const url = `https://api.github.com/repos/${repo}/issues?labels=${encodeURIComponent(label)}&state=all&per_page=${perPage}&page=${page}`;

    const response = await fetch(url, {
      headers: {
        Authorization: `token ${token}`,
        Accept: 'application/vnd.github.v3+json',
        'User-Agent': 'sync-github-issues',
      },
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`GitHub API error: ${response.status} - ${error}`);
    }

    const issues: GitHubIssue[] = await response.json();

    if (issues.length === 0) break;

    allIssues.push(...issues);

    if (issues.length < perPage) break;
    page++;
  }

  return allIssues;
}

function extractEmailFromBody(body: string): string | undefined {
  // Look for email in the issue body (from intake form)
  const emailMatch = body?.match(/\*\*Submitted by:\*\*\s*([^\n]+)/);
  if (emailMatch) {
    const email = emailMatch[1].trim();
    if (email !== 'Not provided' && email.includes('@')) {
      return email;
    }
  }
  return undefined;
}

function transformIssue(issue: GitHubIssue): SyncedIssue {
  const hasHighPriority = issue.labels.some((l) => l.name === HIGH_PRIORITY_LABEL);

  return {
    github_number: issue.number,
    github_url: issue.html_url,
    title: issue.title,
    description: issue.body || '',
    status: issue.state,
    priority: hasHighPriority ? 'high' : 'normal',
    source: 'client-request',
    created_at: issue.created_at,
    updated_at: issue.updated_at,
    closed_at: issue.closed_at,
    submitter_email: extractEmailFromBody(issue.body),
  };
}

function formatAsMarkdown(issues: SyncedIssue[]): string {
  const open = issues.filter((i) => i.status === 'open');
  const closed = issues.filter((i) => i.status === 'closed');

  const lines: string[] = [
    '# Client Requests',
    '',
    `_Last synced: ${new Date().toISOString()}_`,
    '',
    `**${open.length} open** | ${closed.length} closed`,
    '',
  ];

  if (open.length > 0) {
    lines.push('## Open Requests', '');

    // High priority first
    const highPriority = open.filter((i) => i.priority === 'high');
    const normalPriority = open.filter((i) => i.priority === 'normal');

    for (const issue of [...highPriority, ...normalPriority]) {
      const priorityBadge = issue.priority === 'high' ? ' 🔴' : '';
      lines.push(
        `### [#${issue.github_number}](${issue.github_url}) ${issue.title}${priorityBadge}`
      );
      lines.push('');
      if (issue.submitter_email) {
        lines.push(`_Submitted by: ${issue.submitter_email}_`);
      }
      lines.push(`_Created: ${new Date(issue.created_at).toLocaleDateString()}_`);
      lines.push('');
    }
  }

  if (closed.length > 0) {
    lines.push('## Completed', '');

    for (const issue of closed.slice(0, 10)) {
      // Show last 10 completed
      lines.push(`- ~~[#${issue.github_number}](${issue.github_url}) ${issue.title}~~`);
    }

    if (closed.length > 10) {
      lines.push(`- _...and ${closed.length - 10} more_`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const outputJson = args.includes('--output=json');

  console.log('Syncing GitHub issues with label:', LABEL);

  const repo = getGitHubRepo();
  console.log('Repository:', repo);

  const issues = await fetchGitHubIssues(repo, LABEL);
  console.log(`Found ${issues.length} issues`);

  const transformed = issues.map(transformIssue);

  if (outputJson) {
    console.log(JSON.stringify(transformed, null, 2));
    return;
  }

  // Output summary
  const open = transformed.filter((i) => i.status === 'open');
  const highPriority = open.filter((i) => i.priority === 'high');

  console.log('\nSummary:');
  console.log(`  Open: ${open.length} (${highPriority.length} high priority)`);
  console.log(`  Closed: ${transformed.filter((i) => i.status === 'closed').length}`);

  if (open.length > 0) {
    console.log('\nOpen requests:');
    for (const issue of open) {
      const badge = issue.priority === 'high' ? '[HIGH] ' : '';
      console.log(`  ${badge}#${issue.github_number}: ${issue.title}`);
    }
  }

  // Write markdown file
  if (!dryRun) {
    const rootDir = path.resolve(__dirname, '..');
    const outputPath = path.join(rootDir, 'docs', 'backlog', 'client-requests.md');

    const markdown = formatAsMarkdown(transformed);
    fs.writeFileSync(outputPath, markdown);
    console.log(`\nWritten to: ${outputPath}`);

    // Also write JSON for programmatic access
    const jsonPath = path.join(rootDir, 'docs', 'backlog', 'client-requests.json');
    fs.writeFileSync(jsonPath, JSON.stringify(transformed, null, 2));
    console.log(`Written to: ${jsonPath}`);
  } else {
    console.log('\n[Dry run - no files written]');
  }
}

main().catch((error) => {
  console.error('Error:', error.message);
  process.exit(1);
});
