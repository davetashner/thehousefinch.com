# Agent Instructions

This project uses **bd** (beads) for issue tracking. Run `bd onboard` to get started.

## Backlog Tracking Requirements

**CRITICAL: All implementation work must have an associated backlog story.**

### Before Starting Implementation:
1. Check `bd ready` for existing stories matching the work
2. If no matching story exists, create one: `bd create --title "..." --description "..."`
3. Set story to in-progress: `bd update <id> --status in_progress`

### After Work is Complete:
1. Close story when merged successfully and acceptance criteria met: `bd close <id> --message "..."`
2. Create follow-up stories for any incomplete work discovered during implementation

### Minimize Stale Stories:
- Close stories promptly when done - don't let them linger in "open" state
- If a story is blocked, add a comment explaining why
- Review `.beads/current-focus.md` at start of each session

## Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd create             # Create new issue
bd update <id> --status in_progress  # Claim work
bd close <id>         # Complete work
bd sync               # Sync with git
```

## Landing the Plane (Session Completion)

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase
   bd sync
   git push
   git status  # MUST show "up to date with origin"
   ```
5. **Clean up** - Clear stashes, prune remote branches
6. **Verify** - All changes committed AND pushed
7. **Hand off** - Provide context for next session

**CRITICAL RULES:**
- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds

