#!/bin/bash
# Setup GitHub repository settings
# Run after initial push: ./scripts/setup-github.sh

set -e

REPO="davetashner/thehousefinch.com"

echo "🔧 Configuring GitHub repository settings..."

# Enable only squash merging
echo "Setting merge options (squash only)..."
gh api repos/$REPO -X PATCH \
  --field allow_merge_commit=false \
  --field allow_rebase_merge=false \
  --field allow_squash_merge=true \
  --field delete_branch_on_merge=true

# Set up branch protection for main
echo "Setting up branch protection for main..."
gh api repos/$REPO/branches/main/protection \
  --method PUT \
  --header "Accept: application/vnd.github+json" \
  --input - << 'EOF'
{
  "required_status_checks": {
    "strict": true,
    "contexts": ["Build & Test", "Secret Detection"]
  },
  "enforce_admins": false,
  "required_pull_request_reviews": {
    "required_approving_review_count": 0,
    "dismiss_stale_reviews": true
  },
  "restrictions": null,
  "allow_force_pushes": false,
  "allow_deletions": false,
  "required_linear_history": true
}
EOF

echo ""
echo "✅ GitHub repository configured!"
echo ""
echo "Settings applied:"
echo "  • Squash merging only"
echo "  • Delete branch on merge"
echo "  • Main branch protected"
echo "  • CI must pass before merge"
echo "  • Linear history required"
echo ""
echo "To require approvals later:"
echo "  Change required_approving_review_count to 1 in branch protection"
