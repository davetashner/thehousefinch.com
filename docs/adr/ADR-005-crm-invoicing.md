# ADR-005: CRM & Invoicing Platform

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

HoneyBook currently handles:
- Lead/contact management
- Email communication tracking
- Project status tracking
- Invoicing (manual + supply add-ons)
- Automated invoice reminders
- Appointment confirmations/changes/cancellations

The primary pain point with HoneyBook is **scheduling reliability** (shows incorrect availability), which is being addressed by ADR-004 (Cal.com).

## Decision

**Keep HoneyBook for CRM and invoicing. Revisit later if needed.**

### Rationale

1. **Scheduling was the main pain point:** With Cal.com handling scheduling (ADR-004), the primary frustration with HoneyBook is resolved.

2. **Avoid unnecessary migration:** CRM/invoicing migration is significant effort (data migration, workflow changes, team retraining) with unclear benefit if the current system works adequately.

3. **Focus on higher-value work:** Website migration, member portal, and Connectteams integration deliver more value than replacing a working CRM.

4. **Preserve optionality:** Can revisit this decision after the website migration is complete and there's more clarity on whether HoneyBook's CRM/invoicing has remaining pain points.

## Consequences

### Positive
- No migration effort or disruption to existing CRM workflows
- Team continues using familiar tools for contact management and invoicing
- Can focus resources on website migration and new features

### Negative
- Continued HoneyBook subscription cost ($19-79/month)
- Two systems for client management (HoneyBook for CRM, Cal.com for scheduling)
- May need to manually sync some data between systems

### Neutral
- Connectteams integration (Phase 4) will need to account for HoneyBook as the CRM
- Future member portal may need to pull some data from HoneyBook or duplicate it

## Future Considerations

If HoneyBook CRM/invoicing becomes painful, consider:
- **HubSpot CRM (free) + Stripe Invoicing:** Good APIs, no monthly cost
- **Custom solution:** Full control, native Connectteams integration
- **Dubsado or similar:** Purpose-built for service businesses

Trigger to revisit: Significant pain with HoneyBook CRM features, or when Connectteams integration reveals limitations.
