# ADR-001: Hosting Architecture

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

We need to host a website for The House Finch with the following requirements:

- ~10 static pages + blog
- Dynamic scheduling integration (Calendly embed)
- Gift card checkout (Stripe)
- Newsletter signup
- Contact forms
- Future: Member portal with authentication

Constraints:
- AWS account will be isolated (dedicated account for this tenant)
- No direct server management desired
- Kubernetes is overkill for this project's scale
- Cost-conscious (small business)

## Options Considered

### Option A: Static Site (S3 + CloudFront)
- **Pros:** Cheapest, most reliable, minimal attack surface, CDN included, zero server management
- **Cons:** No server-side logic; all dynamic features via client-side JS or external services
- **Cost:** ~$1-5/month

### Option B: Serverless (Lambda + API Gateway)
- **Pros:** Pay-per-use, scales automatically, can handle custom server-side logic
- **Cons:** More complex, cold starts, more moving parts to manage
- **Cost:** ~$5-20/month depending on traffic

### Option C: Container (ECS/Fargate or App Runner)
- **Pros:** Full server capabilities, familiar deployment model
- **Cons:** Higher baseline cost, requires container management
- **Cost:** ~$20-50/month minimum

### Option D: Amplify Hosting
- **Pros:** Managed hosting with CI/CD included, supports SSR frameworks
- **Cons:** Less control, potential vendor lock-in within AWS, opinionated tooling
- **Cost:** ~$5-15/month

## Decision

**Option A: Static Site with S3 + CloudFront**, with Lambda functions added as needed for specific dynamic features.

### Rationale

1. **No server management:** S3 + CloudFront is fully managed with no servers to patch, scale, or monitor.

2. **Cost-effective:** At ~$1-5/month, this is the most economical option for a small business website.

3. **Reliability:** S3 has 99.999999999% durability; CloudFront provides global edge caching. This combination is effectively "unbreakable" for static content.

4. **Security:** Minimal attack surface. No application server means no server vulnerabilities to exploit.

5. **Sufficient for requirements:** The core website features (pages, blog, Calendly embed, Stripe checkout, newsletter signup) work well as static content with client-side JavaScript and third-party service integrations.

6. **Extensible:** When the member portal requires server-side logic (authentication, hour tracking), we can add Lambda functions behind API Gateway without changing the core hosting architecture.

## Consequences

### Positive
- Extremely low operational overhead
- Near-zero downtime risk
- Fast global performance via CloudFront CDN
- Simple deployment (upload files to S3)
- Cost scales linearly with actual usage

### Negative
- No server-side rendering for initial page loads (SEO handled via pre-rendered static HTML)
- Dynamic features require Lambda functions or external services
- Local development requires tooling to simulate S3/CloudFront behavior

### Neutral
- Will need CloudFormation or similar IaC to manage S3 bucket, CloudFront distribution, and Route 53 DNS
- SSL certificates managed via ACM (free, auto-renewing)

## Related Decisions
- ADR-002 (CMS Selection) will determine how static content is generated
- ADR-008 (Member Authentication) will determine if/when Lambda functions are needed
