# ADR-002: CMS Selection

**Status:** Accepted
**Date:** 2026-01-24
**Deciders:** Dave Tashner

## Context

We need a content management system for The House Finch website that allows:
- Editing page content
- Managing blog posts (~24 existing + monthly updates)
- Updating organizer profiles (photos, welcome blurbs)
- Managing testimonials

**User requirements:**
- Primary editor: CEO (non-technical, needs visual/intuitive interface)
- Secondary editor: Dave (technical, comfortable with any tooling)
- Organizers do not need direct publish access; they submit content to CEO/Dave
- Budget-conscious: cheaper is better
- Must work with S3 + CloudFront static hosting (ADR-001)

## Options Considered

### Option A: Headless CMS (Contentful, Sanity, Strapi)
- **Contentful:** Free tier limited (5 users, 25K records), paid starts at $300/mo
- **Sanity:** Generous free tier (3 users, 10K API calls/day, 10GB assets), pay-as-you-go beyond
- **Strapi:** Self-hosted (free) or cloud ($99+/mo), requires server management

### Option B: Git-based CMS (Decap/Netlify CMS, TinaCMS)
- **Pros:** Free, content lives in repo
- **Cons:** Requires GitHub account, editing UI less polished, not intuitive for non-technical users

### Option C: WordPress (Headless)
- **Pros:** Familiar editing experience, huge ecosystem
- **Cons:** Requires hosting ($5-20/mo), security maintenance, overkill for this use case

### Option D: Builder.io / Visual Editor
- **Pros:** True drag-and-drop, very intuitive
- **Cons:** Can produce messy markup, tighter vendor coupling, less content modeling flexibility

## Decision

**Sanity** as the headless CMS.

### Rationale

1. **Visual editing for non-technical users:** Sanity Studio provides an intuitive, customizable editing interface. The CEO can manage content without touching code.

2. **Generous free tier:** 3 users, 10K API requests/day, 10GB asset storage covers this project's needs indefinitely. Pay-as-you-go if we exceed (unlikely).

3. **Excellent developer experience:** Strong TypeScript support, GROQ query language, real-time collaboration, portable content model.

4. **Static site integration:** Content is fetched at build time and rendered to static HTML for S3. No runtime dependency on Sanity for site visitors.

5. **Flexible content modeling:** Custom schemas for pages, blog posts, organizer profiles, testimonials. Can evolve as needs change.

6. **Asset handling:** Built-in image CDN with transformations (resizing, cropping). No need to manage image processing ourselves.

## Implementation Approach

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│  Sanity Studio  │ ───▶ │  Build Process  │ ───▶ │  S3/CloudFront  │
│  (CEO edits)    │      │  (fetch content,│      │  (static HTML)  │
└─────────────────┘      │   generate HTML)│      └─────────────────┘
                         └─────────────────┘
```

- Content changes in Sanity trigger a build webhook
- Build process fetches content via Sanity API, generates static HTML
- Static files deployed to S3, served via CloudFront
- Site visitors never hit Sanity directly (fast, reliable, secure)

## Consequences

### Positive
- CEO gets intuitive visual editing without technical barriers
- Free tier sufficient for project scale
- Content is structured and queryable (not locked in page blobs)
- Real-time preview capabilities available
- No server to manage for CMS

### Negative
- Another external service to depend on (mitigated: content can be exported)
- Learning curve for custom schema development
- Build step required to publish changes (not instant, but typically <2 minutes)

### Neutral
- Need to design content schemas upfront (pages, posts, profiles, testimonials)
- Will use a static site generator (likely Astro or Next.js) to build from Sanity content

## Related Decisions
- ADR-001: Hosting Architecture (S3 + CloudFront) - Sanity feeds the static build
- Future: Static site generator selection (likely in scaffolding task, not a separate ADR)
