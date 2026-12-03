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
    expect(() => loadPosts(badDir)).toThrow('posts.json must be an array');
    fs.rmSync(badDir, { recursive: true, force: true });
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
