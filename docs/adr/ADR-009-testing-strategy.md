# ADR-009: Testing Strategy

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

Need a testing strategy for the website and Lambda functions that covers:
- Component/unit testing
- Integration testing (Stripe, Cal.com, Sanity)
- End-to-end testing (user flows)
- Accessibility testing

**Requirements:**
- Tests run in CI before deploy
- Fast feedback loop
- Easy to write and maintain
- No unnecessary complexity for a relatively simple site

## Decision

### Testing Stack

| Layer | Tool | Purpose |
|-------|------|---------|
| Unit/Component | Vitest + React Testing Library | Fast unit tests, component behavior |
| E2E | Playwright | User flow testing, multi-browser |
| Accessibility | axe-core (via Playwright) | WCAG compliance checks |
| Visual | Playwright screenshots | Basic visual regression |

### Rationale

1. **Vitest over Jest:** Faster execution, native ES modules, Jest-compatible API. Modern choice for Vite-based projects.

2. **Playwright over Cypress:** Faster, built-in multi-browser support, better CI performance, includes accessibility testing via axe integration.

3. **axe-core for accessibility:** Industry standard, integrates with Playwright, catches WCAG violations automatically.

4. **Playwright screenshots for visual:** Built-in, no extra service cost. Can upgrade to Percy/Chromatic later if visual review becomes important.

## Test Structure

```
tests/
  unit/           # Vitest unit tests
  integration/    # API/service integration tests
  e2e/            # Playwright E2E tests
  fixtures/       # Shared test data
```

## Integration Testing Approach

| Service | Test Approach |
|---------|---------------|
| Stripe | Test mode (built-in sandbox) |
| Cal.com | Mock API responses in unit tests |
| Sanity | Mock in unit tests, real in E2E |
| SES | Mock in unit tests, verify in staging |

## CI Pipeline

```yaml
test:
  - vitest run          # Unit tests (~30s)
  - playwright test     # E2E tests (~2-3min)
```

- Tests run on every PR
- E2E tests run against preview deployment
- Coverage thresholds enforced (target: 80% for Lambda functions)

## Consequences

### Positive
- Fast local development feedback (Vitest)
- Comprehensive E2E coverage with accessibility built-in
- No external service costs for testing
- Modern, well-maintained tools

### Negative
- Playwright has a learning curve if unfamiliar
- E2E tests require preview deployment to be meaningful

### Neutral
- May add Percy/Chromatic later if visual review needed
- Coverage thresholds can be adjusted based on experience
