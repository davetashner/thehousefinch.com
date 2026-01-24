# Security Policy

## Secret Protection

This repository has multiple layers of protection against accidental secret commits:

### 1. .gitignore

Common secret file patterns are excluded:
- `.env*` files
- `*.pem`, `*.key`, `*.p12` certificates
- `credentials.json`, `service-account*.json`
- `secrets/` directories

### 2. Pre-commit Hook (Local)

Install the local pre-commit hook to catch secrets before they leave your machine:

```bash
# Option A: Use git's built-in hooks path
git config core.hooksPath .githooks

# Option B: Use pre-commit framework (more features)
pip install pre-commit
pre-commit install
```

The hook uses [gitleaks](https://github.com/gitleaks/gitleaks) to scan staged changes.

Install gitleaks:
```bash
# macOS
brew install gitleaks

# Linux
sudo apt install gitleaks
# or download from https://github.com/gitleaks/gitleaks/releases
```

### 3. CI Secret Scanning

GitHub Actions automatically scans:
- **Gitleaks**: Detects 100+ secret patterns (AWS keys, API tokens, etc.)
- **TruffleHog**: Additional verified secret detection
- **npm audit**: Dependency vulnerability scanning

### 4. Custom Rules

Project-specific patterns in `.gitleaks.toml`:
- AWS Access Keys
- Stripe API keys
- Calendly API tokens
- Generic API key patterns

## What To Do If You Accidentally Commit a Secret

1. **Rotate the secret immediately** - Assume it's compromised
2. **Remove from git history**:
   ```bash
   # Install git-filter-repo
   brew install git-filter-repo

   # Remove the file from all history
   git filter-repo --path path/to/secret/file --invert-paths
   ```
3. **Force push** (coordinate with team):
   ```bash
   git push --force-with-lease
   ```
4. **Add to .gitignore** to prevent future commits

## Reporting Security Issues

If you discover a security vulnerability, please email [security contact] rather than opening a public issue.
