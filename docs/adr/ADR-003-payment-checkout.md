# ADR-003: Payment/Checkout Approach

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

The House Finch needs to sell:
- 3-month membership ($1,080)
- Gift cards: $500, $1,000
- Organizing packages: $200, $300, $400, $600
- Pricing: $100 = 1 hour, 4-hour minimum

Currently using Stripe through Squarespace. Want to maintain Stripe for continuity and keep existing customer payment methods on file.

**Constraints:**
- Static site hosting (S3 + CloudFront) - no server-side code at checkout time
- Simple product catalog (fixed prices, no inventory)
- Must be PCI compliant with minimal effort

## Options Considered

### Option A: Stripe Checkout (Hosted)
- **Pros:** PCI compliant by default, minimal code, trusted UI, handles taxes/receipts
- **Cons:** Redirects user to Stripe-hosted page
- **Cost:** 2.9% + $0.30 per transaction

### Option B: Stripe Elements (Embedded)
- **Pros:** Custom UI stays on site, full design control
- **Cons:** More code to write/maintain, PCI compliance considerations
- **Cost:** 2.9% + $0.30 per transaction

### Option C: Square Online Checkout
- **Pros:** Good if using Square for in-person payments
- **Cons:** Less developer-friendly, would require migrating from Stripe
- **Cost:** 2.9% + $0.30 per transaction

### Option D: Shopify Buy Button
- **Pros:** Full cart experience, inventory management
- **Cons:** Monthly fee, overkill for simple fixed-price products
- **Cost:** $5-39/mo + 2.9% + $0.30

## Decision

**Stripe Checkout (Hosted)** for all payment processing.

### Rationale

1. **Already using Stripe:** Continuity with existing payment setup. Existing customer payment methods remain valid.

2. **PCI compliance handled:** Stripe Checkout is fully PCI compliant. Card data never touches our servers or code.

3. **Perfect for static sites:** No server-side code needed. Create products/prices in Stripe Dashboard, link directly to hosted checkout.

4. **Trusted checkout experience:** Customers recognize Stripe's checkout. Reduces cart abandonment from payment trust concerns.

5. **Minimal code:** Implementation is essentially just links to Stripe-hosted checkout URLs. Can be done with Payment Links (zero code) or Checkout Sessions (minimal Lambda if customization needed).

6. **Built-in features:** Tax calculation, receipts, refunds, and dispute handling all managed in Stripe Dashboard.

## Implementation Approach

### Phase 1: Payment Links (Zero Code)
For simple fixed-price products, use Stripe Payment Links:
1. Create products in Stripe Dashboard (Gift Card $500, Gift Card $1000, etc.)
2. Generate Payment Links for each product
3. Link directly from static site buttons

```html
<a href="https://buy.stripe.com/xxxxx">Buy $500 Gift Card</a>
```

### Phase 2: Checkout Sessions (If Needed)
If we need dynamic pricing or custom metadata (e.g., gift card recipient info):
1. Create a Lambda function to generate Checkout Sessions
2. Call from static site via API Gateway
3. Redirect to returned checkout URL

### Webhook Handling
For order fulfillment (sending gift card codes, updating member hours):
- Configure Stripe webhooks to hit a Lambda function
- Lambda processes `checkout.session.completed` events
- Triggers appropriate fulfillment actions

## Consequences

### Positive
- Zero PCI compliance burden
- Minimal code to write and maintain
- Proven, trusted checkout experience
- Easy refunds and dispute handling via Stripe Dashboard
- Supports Apple Pay, Google Pay automatically

### Negative
- Customer leaves site briefly for checkout (minor UX impact)
- Less control over checkout UI/branding
- Stripe fees (2.9% + $0.30) are non-negotiable at this volume

### Neutral
- Need Lambda for webhook processing (fulfillment)
- Products/prices managed in Stripe Dashboard, not in code

## Related Decisions
- ADR-001: Hosting Architecture - Static site means hosted checkout is ideal
- Future: Member hour purchases may use same approach or integrate with member portal
