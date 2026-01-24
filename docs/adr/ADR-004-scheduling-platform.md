# ADR-004: Scheduling Platform

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

The House Finch needs a scheduling platform for client bookings:
- 7 organizers need to be bookable
- **Booking flow:** Client tries specific organizer → if unavailable, tries another → can fall back to "next available" across all organizers
- Standard session: 9am-1pm (4 hours)
- Required intake fields: address, phone, job description
- Appointment reminders: 1 week out, 1 day before
- Day-before email should include organizer photo and welcome blurb (custom feature)
- SMS opt-in for reminders
- Members/returning clients only for self-booking (future feature)

**Current state:** HoneyBook scheduling is unreliable (shows incorrect availability).

**Constraints:**
- Cost-conscious
- Already committed to AWS infrastructure
- Need flexibility for custom email integration

## Options Considered

### Option A: Calendly Teams
- **Cost:** $16/user × 7 = $112/month
- **Pros:** Reliable, well-known, Round Robin built-in, custom questions
- **Cons:** Expensive, limited email customization, webhook for personalized emails still needed

### Option B: Acuity Scheduling
- **Cost:** $50/month (Growing plan)
- **Pros:** Good customization, multiple staff support
- **Cons:** Limited Round Robin, Squarespace-owned (we're migrating away)

### Option C: Cal.com Self-Hosted on Fargate
- **Cost:** ~$20-40/month (Fargate + RDS)
- **Pros:** Open source, full API access, Round Robin, individual + team booking, unlimited customization
- **Cons:** Self-managed (updates, monitoring), initial setup effort

### Option D: Cal.com Cloud
- **Cost:** $15-30/user × 7 = $105-210/month
- **Pros:** Managed Cal.com
- **Cons:** Similar cost to Calendly, less control than self-hosted

## Decision

**Cal.com self-hosted on AWS Fargate.**

### Rationale

1. **Cost savings:** ~$20-40/month vs $112/month for Calendly Teams. Saves $70-90/month (~$900/year).

2. **Booking flow support:** Cal.com supports both individual user booking pages AND team/Round Robin booking. Clients can:
   - Book specific organizer: `cal.thehousefinch.com/jane`
   - Book any available: `cal.thehousefinch.com/team/organizers`

3. **Full API for custom features:** The personalized day-before email (organizer photo + welcome blurb) requires webhook integration regardless of platform. Cal.com's API gives us full control over this integration.

4. **AWS alignment:** Already using AWS. Fargate is serverless containers - no EC2 instances to manage, auto-scaling, pay for what you use.

5. **Open source flexibility:** Can customize booking flows, intake forms, and email templates directly if needed. No vendor limitations.

6. **Data ownership:** All booking data stays in our AWS account (RDS database). No third-party data concerns.

## Infrastructure

```
┌─────────────────────────────────────────────────────────┐
│                        AWS                               │
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐  │
│  │   Fargate   │───▶│     RDS     │    │     SES     │  │
│  │  (Cal.com)  │    │ (PostgreSQL)│    │  (Emails)   │  │
│  └─────────────┘    └─────────────┘    └─────────────┘  │
│         │                                     ▲         │
│         │              Webhook                │         │
│         └────────────────┬────────────────────┘         │
│                          ▼                              │
│                   ┌─────────────┐                       │
│                   │   Lambda    │                       │
│                   │ (Custom     │                       │
│                   │  Reminders) │                       │
│                   └─────────────┘                       │
└─────────────────────────────────────────────────────────┘
```

- **Fargate:** Runs Cal.com container (1 vCPU, 2GB RAM sufficient)
- **RDS:** PostgreSQL for Cal.com data (db.t4g.micro ~$13/month)
- **Lambda:** Processes webhooks for custom reminder emails
- **SES:** Sends personalized emails with organizer profiles

## Consequences

### Positive
- Significant cost savings vs SaaS alternatives
- Full control over booking experience and data
- API-first enables custom email integration
- Can evolve features without vendor constraints
- Aligns with existing AWS infrastructure

### Negative
- Initial setup effort (Fargate task, RDS, networking)
- Responsible for updates and maintenance
- Must monitor for uptime (CloudWatch alarms)
- Learning curve for Cal.com administration

### Neutral
- Need to configure Cal.com for 7 organizers and team booking
- Custom reminder emails are a separate implementation task (see backlog)

## Implementation Notes

Cal.com Docker deployment: https://github.com/calcom/docker

Estimated Fargate costs:
- Fargate (1 vCPU, 2GB, always-on): ~$25/month
- RDS PostgreSQL (db.t4g.micro): ~$13/month
- Total: ~$38/month

## Related Decisions
- ADR-001: Hosting Architecture - Fargate for Cal.com, S3/CloudFront for main site
- Backlog: Personalized appointment reminder emails (separate implementation)
