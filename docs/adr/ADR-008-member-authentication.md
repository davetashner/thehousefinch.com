# ADR-008: Member Authentication

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

The member portal requires authentication for members to:
- View their hour balance (prepaid/used/remaining)
- View upcoming appointments
- Self-book sessions
- Track session history

**Constraints:**
- Small member count (estimated <100 active members)
- Already using AWS infrastructure
- Lambda + SES already planned for appointment emails
- Simple needs - no social login, no complex permissions

## Options Considered

### Option A: AWS Cognito
- **Cost:** Free up to 50K MAUs
- **Pros:** Native AWS, full user management, hosted UI available
- **Cons:** Complex setup, overkill for simple use case

### Option B: Auth0
- **Cost:** Free up to 7,500 MAUs
- **Pros:** Polished UI, easy integration, well-documented
- **Cons:** External dependency, another service to manage

### Option C: Magic Links (Passwordless)
- **Cost:** ~$0 (Lambda + SES)
- **Pros:** No passwords, simple UX, secure, uses existing infrastructure
- **Cons:** Requires email access for each login

### Option D: Custom JWT + Password
- **Cost:** Hosting only
- **Pros:** Full control
- **Cons:** Must implement password hashing, reset flows, security correctly

## Decision

**Magic Links (Passwordless authentication)** using Lambda + SES.

### Rationale

1. **Simplicity:** No passwords means no password reset flows, no password policies, no credential stuffing attacks.

2. **Reuses existing infrastructure:** Already planning Lambda + SES for appointment reminder emails. Authentication uses the same stack.

3. **Secure:** Magic links are phishing-resistant. Link tokens are single-use and time-limited.

4. **Appropriate for use case:** Members access the portal occasionally (checking hours, booking). The minor friction of checking email is acceptable.

5. **No external dependencies:** No third-party auth service to manage or pay for.

## Implementation

### Login Flow

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Member  │────▶│  Lambda  │────▶│   SES    │────▶│  Member  │
│  enters  │     │ generates│     │  sends   │     │  clicks  │
│  email   │     │  token   │     │  email   │     │  link    │
└──────────┘     └──────────┘     └──────────┘     └──────────┘
                      │                                  │
                      ▼                                  ▼
                ┌──────────┐                      ┌──────────┐
                │ DynamoDB │◀─────────────────────│  Lambda  │
                │ (tokens) │                      │ validates│
                └──────────┘                      │ + issues │
                                                  │  session │
                                                  └──────────┘
```

1. Member enters email on login page
2. Lambda generates secure token, stores in DynamoDB with expiry (15 min)
3. SES sends email with magic link: `portal.thehousefinch.com/auth?token=xxx`
4. Member clicks link
5. Lambda validates token (exists, not expired, not used)
6. Lambda issues session cookie (JWT or secure session ID)
7. Member is logged in

### Session Management

- Session cookie valid for 30 days (remember me by default)
- JWT stored in httpOnly cookie
- Session can be revoked by deleting from DynamoDB

### Security Measures

- Tokens single-use (deleted after validation)
- Tokens expire after 15 minutes
- Rate limiting on login requests (prevent email bombing)
- Email validation against member list (only known members can request links)

## Consequences

### Positive
- No password management overhead
- Resistant to credential stuffing and phishing
- Simple implementation with existing AWS services
- No external auth service costs or dependencies

### Negative
- Members must have email access to log in
- Slight friction compared to saved passwords
- Email deliverability matters (SES reputation)

### Neutral
- Need to maintain member email list (likely in DynamoDB or synced from HoneyBook)
- Session duration is a UX trade-off (longer = convenient, shorter = secure)

## Related Decisions
- ADR-001: Hosting Architecture - Lambda for auth endpoints
- ADR-005: CRM - Member list may sync from HoneyBook
