# Current Focus

## Session: 2026-01-24

### Project Overview
Migrating thehousefinch.com from Squarespace to AWS with:
- Modern, mobile-first website
- Calendly scheduling integration
- Member portal with hour tracking
- CRM and invoicing system
- Integration with Connectteams

### Deployment URLs
| Environment | URL | Notes |
|-------------|-----|-------|
| **Production** | https://d1xo0mwkpss7h6.cloudfront.net | Deploys on merge to main |
| **Staging** | https://dqgzrfwp2k9hb.cloudfront.net/pr-{N}/index.html | Deploys for each PR |

### Backlog Status
- **Total Issues**: 61
- **Open**: 52
- **Closed**: 9
- **Ready to Work**: 7 ADRs remaining

### Recommended Next Items

#### QA/Pipeline Improvements (Ready Now)

**Phase 1 - Quick Wins** ✅ Completed in PR #29
- [x] Add `npm run format:check` to CI Build & Test job
- [x] Fix broken SARIF upload in security.yml
- [x] Add E2E test job that runs after staging deployment

**Phase 2 - Core Testing**
- [x] Integrate accessibility tests (axe-core) into E2E job
- [x] Add Lighthouse CI for performance regression detection
- [ ] Set up coverage thresholds (e.g., 60% minimum)
- [ ] Remove unnecessary AWS credentials from validate-staging (only needs curl)

**Phase 3 - Advanced**
- [x] Visual regression testing with snapshot storage strategy
- [ ] Component-level tests for React components
- [ ] Bundle size tracking with size-limit

#### Accessibility Fixes (Discovered in Testing)
Best-practice issues identified by axe-core accessibility tests:

**Color Contrast** (WCAG AA - serious)
- [ ] Fix gold accent color (#c9a87c) contrast on light backgrounds
  - Team page: team-origin text insufficient contrast (2.1:1, needs 4.5:1)
  - About page: similar gold text issues
  - Membership page: price-callout white on gold insufficient (2.23:1)

**Heading Structure** (Best Practice)
- [ ] Add semantic h1 headings to all pages (currently using h2 as main heading)

**Landmark Structure** (Best Practice)
- [ ] Review aside element placement in about/team pages (nested in main landmark)

#### ADRs (No Blockers)
1. **ADR-001: Hosting Architecture** (thehousefinch.com-7i0) - Decide static vs serverless vs container
2. **ADR-002: CMS Selection** (thehousefinch.com-8eo) - Choose content management approach
3. **ADR-003: Payment/Checkout** (thehousefinch.com-jvy) - Stripe integration approach
4. **ADR-004: Scheduling Platform** (thehousefinch.com-pap) - Calendly configuration
5. **ADR-009: Testing Strategy** (thehousefinch.com-glo) - Unit, E2E, accessibility testing
6. **Extract assets from Squarespace** (thehousefinch.com-p5j) - Can start in parallel

### Completed This Session
- [x] AWS Organizations setup (management account + member accounts)
- [x] AWS account for thehousefinch.com (via Organizations)
- [x] IAM Identity Center (SSO) for account access
- [x] CloudFormation infrastructure (S3 + CloudFront)
- [x] CI/CD pipeline with infrastructure deployment
- [x] Production deployment working
- [x] Staging deployment working (PR previews)
- [x] ADR-010: Infrastructure Deployment Strategy
- [x] ADR-011: CloudFormation Stack Pattern
- [x] Content pages: About, Team, Process, Pricing, Membership, Contact (#20)
- [x] CloudFront routing fix for static pages + favicon (#22)
- [x] About dropdown menu expansion + image shadows (#23)
- [x] CI fix: Dependabot PRs skip deployment gracefully (#27, #28)
- [x] Dependabot: actions/download-artifact v4→v7 (#24)
- [x] Dependabot: aws-actions/configure-aws-credentials v4→v5 (#25)

- [x] Dependabot: codecov/codecov-action v4→v5 (#26)
- [x] QA Pipeline Phase 1: format check, SARIF fix, E2E tests (#29)
- [x] IAM permissions + CloudFormation fixes (#30)
- [x] Page styling updates: process, pricing, membership, about (#31)
- [x] Pre-commit hook for Prettier formatting
- [x] Social and blog pages with Instagram feed grid (#33)
- [x] Blog images fixed: spring-break, spring-cleaning, valentines (converted to proper JPG)
- [x] Social page: updated Connect With Us buttons to outlined style matching site design
- [x] Gift Cards page: product grid with 4 gift card options
- [x] Contact page: restyled to match Squarespace with hero, logo, tagline, closet image, full form fields, and date picker validation
- [x] CI pipeline optimizations: merged validate-staging into deploy-staging, added Playwright browser caching, removed duplicate AWS API calls

### Previously Completed
- [x] GitHub repository created and pushed
- [x] Branch protection enabled (PRs required, squash only)
- [x] Secret scanning enabled (gitleaks + pre-commit hooks)
- [x] Dependabot configured for dependency updates
- [x] Cleanup workflows for staging and artifacts

### Not Ready Yet
- All Phase 1 implementation tasks (blocked by ADRs)
- Phase 2-4 (blocked by Phase 1)
- Custom domain setup (requires DNS cutover decision)

### Open Questions
- Invoice reminder interval (X days) - ask client
- Member hour expiration policy - ask client
- Exact Calendly plan needed after ADR research

### Branching Strategy
- Trunk-based development
- PR → Staging preview → Squash merge to main → Production
- All merges require CI to pass

### Infrastructure Notes
- **CloudFormation Stack**: `thehousefinch-website`
- **Template**: `infrastructure/cloudformation.yml`
- **AWS Region**: us-east-1
- **IAM User for CI**: `github-actions-deploy` (in housefinch account)
