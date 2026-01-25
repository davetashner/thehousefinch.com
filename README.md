# The House Finch Website

[![CI](https://github.com/davetashner/thehousefinch.com/actions/workflows/ci.yml/badge.svg)](https://github.com/davetashner/thehousefinch.com/actions/workflows/ci.yml)

A static website built with [Astro](https://astro.build) and [Sanity CMS](https://www.sanity.io), deployed to AWS S3 + CloudFront.

## Environments

| Environment | URL |
|-------------|-----|
| Production | https://d1xo0mwkpss7h6.cloudfront.net |
| Staging | https://dqgzrfwp2k9hb.cloudfront.net/pr-{N}/index.html |

## Tech Stack

- **Framework:** Astro 4.x (static site generation)
- **UI:** React 19 (islands architecture)
- **CMS:** Sanity (headless CMS with embedded studio)
- **Styling:** CSS (scoped styles in Astro components)
- **Testing:** Vitest (unit), Playwright (E2E), axe-core (accessibility)
- **Hosting:** AWS S3 + CloudFront
- **CI/CD:** GitHub Actions with staging previews

## Getting Started

### Prerequisites

- Node.js 20.x or later
- npm 10.x or later

### Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/davetashner/thehousefinch.com.git
   cd thehousefinch.com
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your Sanity project credentials. To get these:
   - Go to [sanity.io/manage](https://www.sanity.io/manage)
   - Create a new project or select an existing one
   - Copy the Project ID and Dataset name

4. **Start development server:**
   ```bash
   npm run dev
   ```
   The site will be available at http://localhost:4321

### Sanity Studio

The Sanity Studio is embedded in the Astro site at the `/studio` route.

- **Local:** http://localhost:4321/studio
- **Production:** https://thehousefinch.com/studio (once deployed)

To run Sanity Studio standalone (useful for schema development):
```bash
npm run sanity:dev
```

## Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 4321) |
| `npm run build` | Build static site to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint issues |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check formatting (CI) |
| `npm run typecheck` | Run TypeScript type checking |
| `npm test` | Run unit tests with coverage (Vitest) |
| `npm run test:watch` | Run unit tests in watch mode |
| `npm run test:e2e` | Run E2E tests (Playwright) |
| `npm run sanity:dev` | Start Sanity Studio standalone |

## Project Structure

```
.
├── src/
│   ├── components/     # Reusable Astro/React components
│   ├── layouts/        # Page layouts (BaseLayout, etc.)
│   ├── lib/            # Utility functions
│   └── pages/          # Route pages (file-based routing)
├── sanity/
│   ├── schemas/        # Sanity content schemas
│   └── lib/            # Sanity client and helpers
├── public/             # Static assets (favicon, robots.txt)
├── tests/
│   ├── unit/           # Vitest unit tests
│   ├── e2e/            # Playwright E2E tests
│   └── fixtures/       # Shared test data
├── docs/
│   └── adr/            # Architecture Decision Records
└── infrastructure/     # AWS CloudFormation templates
```

## Deployment

Deployments are automated via GitHub Actions:

- **Pull Requests:** Deploy to staging preview, run E2E tests, Lighthouse CI, and accessibility checks
- **Merge to main:** Deploy to production with CloudFront cache invalidation

The CI pipeline includes:
- Lint, format check, type check
- Unit tests with 60% coverage threshold
- Security scanning (gitleaks, npm audit)
- CloudFormation template validation
- E2E tests against staging deployment
- Lighthouse performance/accessibility audits

See `.github/workflows/ci.yml` for details.

## Architecture Decisions

Key decisions are documented in `docs/adr/`:

| ADR | Decision |
|-----|----------|
| [ADR-001](docs/adr/ADR-001-hosting-architecture.md) | Hosting: S3 + CloudFront |
| [ADR-002](docs/adr/ADR-002-cms-selection.md) | CMS: Sanity |
| [ADR-003](docs/adr/ADR-003-payment-checkout.md) | Payments: Stripe Checkout |
| [ADR-004](docs/adr/ADR-004-scheduling-platform.md) | Scheduling: Cal.com |
| [ADR-005](docs/adr/ADR-005-crm-invoicing.md) | CRM: HoneyBook |
| [ADR-006](docs/adr/ADR-006-newsletter-provider.md) | Newsletter: Mailchimp |
| [ADR-008](docs/adr/ADR-008-member-authentication.md) | Auth: Magic Links |
| [ADR-009](docs/adr/ADR-009-testing-strategy.md) | Testing: Vitest + Playwright |

## License

Proprietary - The House Finch
