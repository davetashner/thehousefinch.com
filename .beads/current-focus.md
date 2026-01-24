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
- **Total Issues**: 58
- **Open**: 58
- **Ready to Work**: 9 ADRs + infrastructure setup

### Recommended Next Items

#### Immediate (No Blockers)
1. **ADR-001: Hosting Architecture** (thehousefinch.com-7i0) - Decide static vs serverless vs container
2. **ADR-002: CMS Selection** (thehousefinch.com-8eo) - Choose content management approach
3. **ADR-003: Payment/Checkout** (thehousefinch.com-jvy) - Stripe integration approach
4. **ADR-004: Scheduling Platform** (thehousefinch.com-pap) - Calendly configuration
5. **ADR-009: Testing Strategy** (thehousefinch.com-glo) - Unit, E2E, accessibility testing
6. **Set up isolated AWS account** (thehousefinch.com-8oj) - Can start in parallel
7. **Extract assets from Squarespace** (thehousefinch.com-p5j) - Can start in parallel

### Completed
- [x] GitHub repository created and pushed
- [x] Branch protection enabled (PRs required, squash only)
- [x] CI/CD pipeline configured
- [x] Secret scanning enabled (gitleaks + pre-commit hooks)
- [x] Dependabot configured for dependency updates
- [x] Cleanup workflows for staging and artifacts

### Not Ready Yet
- All Phase 1 implementation tasks (blocked by ADRs)
- Phase 2-4 (blocked by Phase 1)

### Open Questions
- Invoice reminder interval (X days) - ask client
- Member hour expiration policy - ask client
- Exact Calendly plan needed after ADR research

### Branching Strategy
- Trunk-based development
- PR → Staging preview → Squash merge to main → Production
- All merges require CI to pass
