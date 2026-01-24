#!/bin/bash
# Setup GitHub repository settings
# Run after initial push: ./scripts/setup-github.sh

set -e

REPO="davetashner/thehousefinch.com"

echo "🔧 Configuring GitHub repository settings..."

# Enable only squash merging
echo "Setting merge options (squash only)..."
gh repo edit $REPO \
  --enable-squash-merge \
  --disable-merge-commit \
  --disable-rebase-merge \
  --delete-branch-on-merge

# Set up branch protection for main
echo "Setting up branch protection for main..."
gh api repos/$REPO/branches/main/protection \
  --method PUT \
  --header "Accept: application/vnd.github+json" \
  --field required_status_checks='{"strict":true,"contexts":["Build & Test","Secret Detection"]}' \
  --field enforce_admins=false \
  --field required_pull_request_reviews='{"required_approving_review_count":0,"dismiss_stale_reviews":true}' \
  --field restrictions=null \
  --field allow_force_pushes=false \
  --field allow_deletions=false

echo "✅ GitHub repository configured!"
echo ""
echo "Settings applied:"
echo "  • Squash merging only"
echo "  • Delete branch on merge"
echo "  • Main branch protected"
echo "  • CI must pass before merge"
echo ""
echo "To require approvals later, run:"
echo "  gh api repos/$REPO/branches/main/protection -X PUT ... --field required_pull_request_reviews='{\"required_approving_review_count\":1}'"
