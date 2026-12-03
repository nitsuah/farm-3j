import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import { loadPosts, getPostBySlug, getAllSlugs, type Post } from './blog';

const TEST_DIR = path.join(__dirname, 'test-posts');

beforeAll(() => {
  if (!fs.existsSync(TEST_DIR)) {
    fs.mkdirSync(TEST_DIR, { recursive: true });
  }
  const posts = [
    {
      slug: 'first-post',
      title: 'First Post',
      date: '2024-01-15',
      excerpt: 'This is the first post.',
      tags: ['farm', 'rts'],
      coverImage: '/images/first.png',
      content: 'Full content of first post.',
    },
    {
      slug: 'second-post',
      title: 'Second Post',
      date: '2024-02-20',
      excerpt: 'This is the second post.',
      tags: ['gaming'],
      content: 'Full content of second post.',
    },
  ];
  fs.writeFileSync(
    path.join(TEST_DIR, 'posts.json'),
    JSON.stringify(posts, null, 2)
  );
});

afterAll(() => {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
});

describe('loadPosts', () => {
  it('gives posts[0] with slug="first-post", title="First Post", date="2024-01-15", excerpt="This is the first post.", tags=["farm","rts"], coverImage="/images/first.png", content="Full content of first post."', () => {
    const posts = loadPosts(TEST_DIR);
    expect(posts[0]).toEqual({
      slug: 'first-post',
      title: 'First Post',
      date: '2024-01-15',
      excerpt: 'This is the first post.',
      tags: ['farm', 'rts'],
      coverImage: '/images/first.png',
      content: 'Full content of first post.',
    });
  });

  it('gives posts[1] with coverImage=undefined', () => {
    const posts = loadPosts(TEST_DIR);
    expect(posts[1]?.coverImage).toBeUndefined();
  });

  it('gives [] for nonexistent path', () => {
    const posts = loadPosts('/nonexistent/path');
    expect(posts).toEqual([]);
  });

  it('throws "posts.json must be an array" for non-array JSON', () => {
    const badDir = path.join(__dirname, 'test-posts-bad');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify({ not: 'array' })
    );
    try {
      expect(() => loadPosts(badDir)).toThrow('posts.json must be an array');
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty slug', () => {
    const badDir = path.join(__dirname, 'test-posts-empty-slug');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: '',
          title: 'T',
          date: '2024-01-01',
          excerpt: 'e',
          content: 'c',
        },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: slug'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for non-string slug', () => {
    const badDir = path.join(__dirname, 'test-posts-nonstring-slug');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 123,
          title: 'T',
          date: '2024-01-01',
          excerpt: 'e',
          content: 'c',
        },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: slug'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty title', () => {
    const badDir = path.join(__dirname, 'test-posts-empty-title');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 's',
          title: '',
          date: '2024-01-01',
          excerpt: 'e',
          content: 'c',
        },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: title'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty date', () => {
    const badDir = path.join(__dirname, 'test-posts-empty-date');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        { slug: 's', title: 'T', date: '', excerpt: 'e', content: 'c' },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: date'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty excerpt', () => {
    const badDir = path.join(__dirname, 'test-posts-empty-excerpt');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 's',
          title: 'T',
          date: '2024-01-01',
          excerpt: '',
          content: 'c',
        },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: excerpt'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty content', () => {
    const badDir = path.join(__dirname, 'test-posts-empty-content');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 's',
          title: 'T',
          date: '2024-01-01',
          excerpt: 'e',
          content: '',
        },
      ])
    );
    try {
      expect(() => loadPosts(badDir)).toThrow(
        'missing or invalid required field: content'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('returns first post for duplicate slugs', () => {
    const badDir = path.join(__dirname, 'test-posts-duplicate-slug');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 'same',
          title: 'First',
          date: '2024-01-01',
          excerpt: 'e1',
          content: 'c1',
        },
        {
          slug: 'same',
          title: 'Second',
          date: '2024-01-02',
          excerpt: 'e2',
          content: 'c2',
        },
      ])
    );
    try {
      const posts = loadPosts(badDir);
      const post = getPostBySlug(posts, 'same');
      expect(post?.title).toBe('First');
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('handles tags as non-array', () => {
    const badDir = path.join(__dirname, 'test-posts-tags-not-array');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'posts.json'),
      JSON.stringify([
        {
          slug: 's',
          title: 'T',
          date: '2024-01-01',
          excerpt: 'e',
          content: 'c',
          tags: 'not-array',
        },
      ])
    );
    try {
      const posts = loadPosts(badDir);
      expect(posts[0]?.tags).toEqual([]);
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });
});

describe('getPostBySlug', () => {
  let posts: Post[];

  beforeAll(() => {
    posts = loadPosts(TEST_DIR);
  });

  it('gives post with title="First Post" for slug="first-post"', () => {
    const post = getPostBySlug(posts, 'first-post');
    expect(post).toBeDefined();
    expect(post?.title).toBe('First Post');
  });

  it('gives undefined for missing slug', () => {
    const post = getPostBySlug(posts, 'missing');
    expect(post).toBeUndefined();
  });
});

describe('getAllSlugs', () => {
  let posts: Post[];

  beforeAll(() => {
    posts = loadPosts(TEST_DIR);
  });

  it('gives ["first-post","second-post"]', () => {
    const slugs = getAllSlugs(posts);
    expect(slugs).toEqual(['first-post', 'second-post']);
  });
});
