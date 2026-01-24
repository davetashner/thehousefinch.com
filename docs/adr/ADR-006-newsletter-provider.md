# ADR-006: Newsletter Provider

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

The House Finch sends a monthly newsletter to clients and subscribers. Currently using Squarespace's built-in newsletter feature. Need to migrate to a standalone provider as part of the website migration.

**Requirements:**
- Import existing subscriber list from Squarespace
- Embeddable signup form for new website
- Easy newsletter creation and sending (CEO will manage)
- Basic analytics (opens, clicks)
- GDPR/CAN-SPAM compliance built-in

## Options Considered

### Option A: Mailchimp
- **Cost:** Free up to 500 contacts, $13+/month after
- **Pros:** Industry standard, intuitive editor, good templates, reliable deliverability

### Option B: ConvertKit
- **Cost:** Free up to 10K subscribers (limited), $15+/month for full features
- **Pros:** Creator-focused, clean UI, good automation

### Option C: Buttondown
- **Cost:** Free up to 100, $9/month after
- **Pros:** Simple, developer-friendly, affordable

### Option D: Amazon SES + Custom
- **Cost:** ~$0.10 per 1,000 emails
- **Pros:** Cheapest at scale
- **Cons:** Requires building sending infrastructure

## Decision

**Mailchimp** for newsletter management.

### Rationale

1. **Free tier sufficient:** Current subscriber count fits within Mailchimp's 500-contact free tier.

2. **Familiar and intuitive:** Mailchimp is widely used; the CEO will likely find it familiar or easy to learn. Good template editor for non-technical users.

3. **Easy migration:** Squarespace subscriber export imports directly into Mailchimp.

4. **Embeddable forms:** Simple embed code for signup forms on the static site.

5. **Compliance built-in:** Automatic unsubscribe handling, GDPR tools, CAN-SPAM footer.

## Implementation

1. Create Mailchimp account (free tier)
2. Export subscribers from Squarespace
3. Import subscribers into Mailchimp audience
4. Create signup form and embed on website
5. Set up newsletter template matching site branding

## Consequences

### Positive
- No cost while under 500 subscribers
- Reliable email deliverability
- Built-in analytics and compliance
- Easy for non-technical users

### Negative
- Cost increases if subscriber list grows significantly ($13+/month at 500+)
- Some Mailchimp UI complexity for simple use case

### Neutral
- Monthly newsletter workflow moves from Squarespace to Mailchimp
- Signup form styled via embed code (may need CSS adjustments)
