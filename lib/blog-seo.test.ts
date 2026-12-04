import { describe, it, expect } from 'vitest';
import { generateBlogPostJsonLd } from './blog-seo';
import type { Post } from './blog';

const samplePost: Post = {
  slug: 'first-post',
  title: 'First Post',
  date: '2024-01-15',
  excerpt: 'This is the first post.',
  content: 'Full content of first post.',
  tags: ['farm', 'rts'],
  coverImage: '/images/first.png',
};

const samplePostNoCover: Post = {
  slug: 'second-post',
  title: 'Second Post',
  date: '2024-01-16',
  excerpt: 'This is the second post.',
  content: 'Full content of second post.',
  tags: ['gaming'],
};

const postWithAbsoluteImage: Post = {
  slug: 'third-post',
  title: 'Third Post',
  date: '2024-01-17',
  excerpt: 'This is the third post.',
  content: 'Full content of third post.',
  tags: ['news'],
  coverImage: 'https://cdn.example.com/image.png',
};

const postNoTags: Post = {
  slug: 'fourth-post',
  title: 'Fourth Post',
  date: '2024-01-18',
  excerpt: 'This is the fourth post.',
  content: 'Full content of fourth post.',
  tags: [],
};

describe('generateBlogPostJsonLd', () => {
  it('generates correct JSON-LD for a post with cover image', () => {
    const result = generateBlogPostJsonLd(samplePost, 'https://example.com');
    expect(result).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'First Post',
      datePublished: '2024-01-15',
      description: 'This is the first post.',
      articleBody: 'Full content of first post.',
      url: 'https://example.com/blog/first-post',
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': 'https://example.com/blog/first-post',
      },
      author: {
        '@type': 'Person',
        name: 'Farm 3j',
      },
      publisher: {
        '@type': 'Organization',
        name: 'Farm 3j',
        logo: {
          '@type': 'ImageObject',
          url: 'https://example.com/placeholder-logo.png',
        },
      },
      keywords: 'farm, rts',
      image: 'https://example.com/images/first.png',
    });
  });

  it('generates JSON-LD without image property and with keywords=gaming for post without cover', () => {
    const result = generateBlogPostJsonLd(
      samplePostNoCover,
      'https://example.com'
    );
    expect(result).not.toHaveProperty('image');
    expect(result).toEqual(
      expect.objectContaining({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: 'Second Post',
        datePublished: '2024-01-16',
        description: 'This is the second post.',
        articleBody: 'Full content of second post.',
        url: 'https://example.com/blog/second-post',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': 'https://example.com/blog/second-post',
        },
        author: {
          '@type': 'Person',
          name: 'Farm 3j',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Farm 3j',
          logo: {
            '@type': 'ImageObject',
            url: 'https://example.com/placeholder-logo.png',
          },
        },
        keywords: 'gaming',
      })
    );
  });

  it('handles trailing slash in siteUrl (no double slash)', () => {
    const result = generateBlogPostJsonLd(samplePost, 'https://example.com/');
    expect(result).toEqual(
      expect.objectContaining({
        url: 'https://example.com/blog/first-post',
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': 'https://example.com/blog/first-post',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Farm 3j',
          logo: {
            '@type': 'ImageObject',
            url: 'https://example.com/placeholder-logo.png',
          },
        },
      })
    );
  });

  it('uses absolute image URL as-is', () => {
    const result = generateBlogPostJsonLd(
      postWithAbsoluteImage,
      'https://example.com'
    );
    expect(result).toEqual(
      expect.objectContaining({
        image: 'https://cdn.example.com/image.png',
      })
    );
  });

  it('generates empty keywords string for post with no tags', () => {
    const result = generateBlogPostJsonLd(postNoTags, 'https://example.com');
    expect(result).toEqual(
      expect.objectContaining({
        keywords: '',
      })
    );
  });
});
