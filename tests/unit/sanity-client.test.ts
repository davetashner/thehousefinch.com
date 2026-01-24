import { describe, it, expect } from 'vitest';
import { queries } from '../../sanity/lib/client';

describe('Sanity GROQ Queries', () => {
  it('should generate correct page query by slug', () => {
    const query = queries.pageBySlug('home');
    expect(query).toContain('slug.current == "home"');
    expect(query).toContain('_type == "page"');
  });

  it('should generate correct post query by slug', () => {
    const query = queries.postBySlug('my-post');
    expect(query).toContain('slug.current == "my-post"');
    expect(query).toContain('_type == "post"');
  });

  it('should have allPages query', () => {
    expect(queries.allPages).toContain('_type == "page"');
    expect(queries.allPages).toContain('order(title asc)');
  });

  it('should have allPosts query ordered by date', () => {
    expect(queries.allPosts).toContain('_type == "post"');
    expect(queries.allPosts).toContain('order(publishedAt desc)');
  });
});
