import { describe, it, expect } from 'vitest';
import { generateGalleryItemJsonLd } from './gallery-seo';
import { type GalleryItem } from './gallery';

describe('generateGalleryItemJsonLd', () => {
  const baseItem: GalleryItem = {
    slug: 'first-image',
    title: 'First Image',
    date: '2024-01-15',
    excerpt: 'This is the first image.',
    content: 'Full content of first image.',
    tags: ['farm', 'rts'],
    coverImage: '/images/first.png',
  };

  it('generates full JSON-LD with cover image', () => {
    const result = generateGalleryItemJsonLd(baseItem, 'https://example.com');
    expect(result).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      name: 'First Image',
      description: 'This is the first image.',
      datePublished: '2024-01-15',
      contentUrl: 'https://example.com/images/first.png',
      url: 'https://example.com/gallery/first-image',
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

  it('generates JSON-LD without cover image', () => {
    const item: GalleryItem = {
      ...baseItem,
      slug: 'second-image',
      title: 'Second Image',
      date: '2024-01-16',
      excerpt: 'This is the second image.',
      content: 'Full content of second image.',
      tags: ['gaming'],
      coverImage: undefined,
    };
    const result = generateGalleryItemJsonLd(item, 'https://example.com');
    expect(result).toEqual({
      '@context': 'https://schema.org',
      '@type': 'ImageObject',
      name: 'Second Image',
      description: 'This is the second image.',
      datePublished: '2024-01-16',
      url: 'https://example.com/gallery/second-image',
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
    });
    expect(result).not.toHaveProperty('contentUrl');
    expect(result).not.toHaveProperty('image');
  });

  it('handles trailing slash in siteUrl', () => {
    const result = generateGalleryItemJsonLd(baseItem, 'https://example.com/');
    expect(result).toEqual(
      expect.objectContaining({
        url: 'https://example.com/gallery/first-image',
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

  it('handles absolute coverImage URL', () => {
    const item: GalleryItem = {
      ...baseItem,
      slug: 'third-image',
      title: 'Third Image',
      date: '2024-01-17',
      excerpt: 'This is the third image.',
      content: 'Full content of third image.',
      tags: ['news'],
      coverImage: 'https://cdn.example.com/image.png',
    };
    const result = generateGalleryItemJsonLd(item, 'https://example.com');
    expect(result).toEqual(
      expect.objectContaining({
        contentUrl: 'https://cdn.example.com/image.png',
        image: 'https://cdn.example.com/image.png',
      })
    );
  });

  it('handles empty tags array', () => {
    const item: GalleryItem = {
      ...baseItem,
      slug: 'fourth-image',
      title: 'Fourth Image',
      date: '2024-01-18',
      excerpt: 'This is the fourth image.',
      content: 'Full content of fourth image.',
      tags: [],
    };
    const result = generateGalleryItemJsonLd(item, 'https://example.com');
    expect(result).toEqual(
      expect.objectContaining({
        keywords: '',
      })
    );
  });

  it('resolves relative http- prefixed filename against site URL', () => {
    const item: GalleryItem = {
      ...baseItem,
      slug: 'http-banner',
      title: 'HTTP Banner',
      date: '2024-01-19',
      excerpt: 'HTTP banner test.',
      content: 'Full content http banner.',
      tags: ['test'],
      coverImage: 'http-banner.png',
    };
    const result = generateGalleryItemJsonLd(item, 'https://example.com');
    expect(result).toEqual(
      expect.objectContaining({
        contentUrl: 'https://example.com/http-banner.png',
        image: 'https://example.com/http-banner.png',
      })
    );
  });
});
