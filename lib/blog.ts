import fs from 'fs';
import path from 'path';

export interface PostMetadata {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  coverImage?: string;
}

export interface Post extends PostMetadata {
  content: string;
}

export function loadPosts(postsDir: string): Post[] {
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal -- postsDir is a content directory chosen by server code; no caller in this repo passes request input, and 'posts.json' is a constant
  const filePath = path.join(postsDir, 'posts.json');
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error('posts.json must be an array');
  }
  return data.map((post: unknown, index: number) => {
    const p = post as Record<string, unknown>;
    const requiredFields = [
      'slug',
      'title',
      'date',
      'excerpt',
      'content',
    ] as const;
    for (const field of requiredFields) {
      const value = p[field];
      if (
        value === undefined ||
        value === null ||
        typeof value !== 'string' ||
        value.length === 0
      ) {
        throw new Error(
          `posts.json[${index}] missing or invalid required field: ${field}`
        );
      }
    }
    return {
      slug: String(p.slug),
      title: String(p.title),
      date: String(p.date),
      excerpt: String(p.excerpt),
      tags: Array.isArray(p.tags) ? p.tags.map(String) : [],
      coverImage: p.coverImage ? String(p.coverImage) : undefined,
      content: String(p.content),
    };
  });
}

export function getPostBySlug(posts: Post[], slug: string): Post | undefined {
  return posts.find(p => p.slug === slug);
}

export function getAllSlugs(posts: Post[]): string[] {
  return posts.map(p => p.slug);
}
