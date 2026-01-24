# ADR-007: Analytics Approach

**Status:** Proposed
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

Need website analytics to understand:
- Traffic patterns and popular pages
- Conversion tracking (newsletter signups, gift card purchases, booking clicks)
- Basic visitor demographics

## Options Considered

### Option A: Google Analytics 4 (GA4)
- **Cost:** Free
- **Pros:** Powerful, industry standard, integrates with everything, conversion tracking
- **Cons:** Complex UI, privacy concerns, requires cookie consent banner

### Option B: Plausible
- **Cost:** $9/month
- **Pros:** Simple dashboard, privacy-focused, no cookie consent needed
- **Cons:** Less detailed data, monthly cost

### Option C: Umami (Self-hosted)
- **Cost:** Free (hosting only)
- **Pros:** Privacy-focused, own your data
- **Cons:** Additional infrastructure to maintain

### Option D: No Analytics
- **Cost:** Free
- **Pros:** Simplest, no privacy concerns
- **Cons:** No insight into site performance

## Proposed Decision

**Google Analytics 4 (GA4)** - leaning this direction due to free cost and comprehensive feature set.

### Considerations Before Finalizing

- Cookie consent banner implementation required
- GA4 setup complexity vs actual analytics needs
- Privacy trade-offs acceptable for business insights

## Consequences (if GA4 selected)

### Positive
- No monthly cost
- Comprehensive conversion tracking
- Industry-standard reporting
- Integrates with Google Ads if ever needed

### Negative
- Must implement cookie consent banner (GDPR/CCPA)
- Complex UI with learning curve
- User data shared with Google

## Next Steps

Finalize this decision before implementing analytics. Implementation task is blocked pending final approval.
