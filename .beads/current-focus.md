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
- **ADRs**: 8 of 9 complete (ADR-007 Analytics pending final decision)
- **QA Pipeline**: Phases 1-2 complete, Phase 3 in progress

### Recommended Next Items

#### 1. Accessibility Fixes (High Priority - User-Facing)
Issues identified by axe-core accessibility tests:

**Color Contrast** (WCAG AA - serious)
- [x] Fix gold accent color (#c9a87c → #8b6508) contrast on light backgrounds
  - Updated to 4.8:1 contrast ratio (WCAG AA compliant)
  - Removed color-contrast from disabled accessibility test rules

**Heading Structure** (Best Practice)
- [x] Add semantic h1 headings to all pages
  - Added visually-hidden h1 to: index, pricing, process, contact, social, membership, gift-cards, blog
  - Removed page-has-heading-one from disabled accessibility test rules

**Landmark Structure** (Best Practice)
- [ ] Review aside element placement in about/team pages (nested in main landmark)

#### 2. ADR-007: Analytics (Quick Decision)
- [ ] Finalize GA4 decision (currently "Proposed", leaning GA4)

#### 3. Phase 1 Implementation (Ready to Start)
With ADRs complete, can begin actual feature implementation:
- [ ] Sanity CMS integration (content management)
- [ ] Stripe Checkout integration (gift cards, memberships)
- [ ] Cal.com setup (scheduling)
- [ ] Member authentication (magic links)
- [ ] Custom domain setup (DNS cutover)

#### 4. QA Pipeline Phase 3 (Lower Priority)
- [ ] Component-level tests for React components
- [ ] Bundle size tracking with size-limit

### Completed QA/Pipeline Work
- ✅ Phase 1: Format check, SARIF fix, E2E tests (#29)
- ✅ Phase 2: axe-core, Lighthouse CI, coverage thresholds (#35, #36)
- ✅ Visual regression testing with snapshots (#35)

### Completed ADRs
| ADR | Decision |
|-----|----------|
| ADR-001 Hosting | Static Site with S3 + CloudFront |
| ADR-002 CMS | Sanity |
| ADR-003 Payment | Stripe Checkout (Hosted) |
| ADR-004 Scheduling | Cal.com self-hosted on Fargate |
| ADR-005 CRM/Invoicing | Keep HoneyBook |
| ADR-006 Newsletter | Mailchimp |
| ADR-008 Auth | Magic Links via Lambda + SES |
| ADR-009 Testing | Vitest + Playwright + axe-core |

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
- [x] Coverage thresholds: 60% minimum enforced for testable code (#36)

### Previously Completed
- [x] GitHub repository created and pushed
- [x] Branch protection enabled (PRs required, squash only)
- [x] Secret scanning enabled (gitleaks + pre-commit hooks)
- [x] Dependabot configured for dependency updates
- [x] Cleanup workflows for staging and artifacts

### Not Ready Yet
- Phase 2-4 implementation (blocked by Phase 1)

### Open Questions
- Invoice reminder interval (X days) - ask client
- Member hour expiration policy - ask client
- DNS cutover timing - when to switch from Squarespace

### Branching Strategy
- Trunk-based development
- PR → Staging preview → Squash merge to main → Production
- All merges require CI to pass

### Infrastructure Notes
- **CloudFormation Stack**: `thehousefinch-website`
- **Template**: `infrastructure/cloudformation.yml`
- **AWS Region**: us-east-1
- **IAM User for CI**: `github-actions-deploy` (in housefinch account)
