# Current Focus

## Session: 2026-01-23

### Project Overview
Migrating thehousefinch.com from Squarespace to AWS with:
- Modern, mobile-first website
- Calendly scheduling integration
- Member portal with hour tracking
- CRM and invoicing system
- Integration with Connectteams

### Backlog Status
- **Total Issues**: 57
- **Open**: 57
- **Ready to Work**: 8 ADRs + infrastructure setup

### Recommended Next Items

#### Immediate (No Blockers)
1. **ADR-001: Hosting Architecture** (thehousefinch.com-7i0) - Decide static vs serverless vs container
2. **ADR-002: CMS Selection** (thehousefinch.com-8eo) - Choose content management approach
3. **ADR-003: Payment/Checkout** (thehousefinch.com-jvy) - Stripe integration approach
4. **ADR-004: Scheduling Platform** (thehousefinch.com-pap) - Calendly configuration
5. **Set up isolated AWS account** (thehousefinch.com-8oj) - Can start in parallel
6. **Extract assets from Squarespace** (thehousefinch.com-p5j) - Can start in parallel
7. **Set up GitHub repository** (thehousefinch.com-6sj) - Already initialized locally

### Not Ready Yet
- All Phase 1 implementation tasks (blocked by ADRs)
- Phase 2-4 (blocked by Phase 1)

### Open Questions
- Invoice reminder interval (X days) - ask client
- Member hour expiration policy - ask client
- Exact Calendly plan needed after ADR research

### Notes
- Git repo initialized, remote added: git@github.com:davetashner/thehousefinch.com.git
- bd CLI configured and working
- 8 ADRs capture key architectural decisions
