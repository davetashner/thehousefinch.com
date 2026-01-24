# Contributing

## Branching Strategy

We use **trunk-based development** with a single `main` branch:

```
feature-branch → PR → staging preview → merge to main → production
```

### Workflow

1. **Create a feature branch** from `main`:
   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/your-feature-name
   ```

2. **Make changes and commit**:
   ```bash
   git add .
   git commit -m "Add your feature"
   ```

3. **Push and create a PR**:
   ```bash
   git push -u origin feature/your-feature-name
   # Open PR against main in GitHub
   ```

4. **CI runs automatically**:
   - ✅ Build & tests
   - ✅ Security scans (secrets, dependencies)
   - ✅ Deploy to staging preview (link posted as PR comment)

5. **Review and merge**:
   - Get approval
   - Merge to `main`
   - 🚀 Automatically deploys to production

### Branch Naming

- `feature/` - New features
- `fix/` - Bug fixes
- `chore/` - Maintenance, dependencies
- `docs/` - Documentation only

### Environments

| Environment | URL | Trigger |
|-------------|-----|---------|
| Staging | CloudFront: `dqgzrfwp2k9hb.cloudfront.net/pr-{N}/index.html` | PR opened/updated |
| Production | CloudFront: `d1xo0mwkpss7h6.cloudfront.net` | Merge to `main` |

> **Note**: Custom domain (`thehousefinch.com`) will be configured after DNS cutover.

### Testing Deployments

**Staging**: When you open a PR, a staging preview is automatically deployed. The bot will comment on your PR with the preview URL.

**Production**: After merging to `main`, the site deploys to production within 2-3 minutes. Check the GitHub Actions workflow for status.

### Protected Branch Rules

`main` branch is protected:
- ✅ Requires PR (no direct pushes)
- ✅ Requires CI to pass before merge
- ✅ Squash merges only (clean linear history)
- ⚙️ Requires at least 1 approval (optional, enable when team grows)

### Merge Strategy

**Squash merge only** - All commits in a PR are squashed into a single commit on main. This keeps the main branch history clean and linear.

When merging:
1. Use the PR title as the commit message
2. Include relevant details in the commit body
3. Reference the PR number: `(#123)`

## Local Development

```bash
# Install dependencies
npm install

# Start dev server
npm run dev

# Run tests
npm test

# Lint
npm run lint

# Build
npm run build
```

## Before Committing

The pre-commit hook automatically runs:
- Secret detection (gitleaks)
- Large file check
- JSON/YAML validation

If you need to bypass (not recommended):
```bash
git commit --no-verify
```
