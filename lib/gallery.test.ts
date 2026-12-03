import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import fs from 'fs';
import path from 'path';
import {
  loadGalleryItems,
  getGalleryItemBySlug,
  getAllGallerySlugs,
  type GalleryItem,
} from './gallery';

const TEST_DIR = path.join(__dirname, 'test-gallery');

beforeAll(() => {
  if (!fs.existsSync(TEST_DIR)) {
    fs.mkdirSync(TEST_DIR, { recursive: true });
  }
  const items = [
    {
      slug: 'farm-screenshot-1',
      title: 'Farm Screenshot 1',
      date: '2024-01-15',
      excerpt: 'First farm screenshot.',
      tags: ['farm', 'screenshot'],
      coverImage: '/images/farm1.png',
      content: 'Full description of first farm screenshot.',
    },
    {
      slug: 'farm-screenshot-2',
      title: 'Farm Screenshot 2',
      date: '2024-01-16',
      excerpt: 'Second farm screenshot.',
      tags: ['farm', 'screenshot'],
      content: 'Full description of second farm screenshot.',
    },
  ];
  fs.writeFileSync(
    path.join(TEST_DIR, 'gallery.json'),
    JSON.stringify(items, null, 2)
  );
});

afterAll(() => {
  if (fs.existsSync(TEST_DIR)) {
    fs.rmSync(TEST_DIR, { recursive: true, force: true });
  }
});

describe('loadGalleryItems', () => {
  it('gives items[0] with slug="farm-screenshot-1", title="Farm Screenshot 1", date="2024-01-15", excerpt="First farm screenshot.", tags=["farm","screenshot"], coverImage="/images/farm1.png", content="Full description of first farm screenshot."', () => {
    const items = loadGalleryItems(TEST_DIR);
    expect(items[0]).toEqual({
      slug: 'farm-screenshot-1',
      title: 'Farm Screenshot 1',
      date: '2024-01-15',
      excerpt: 'First farm screenshot.',
      tags: ['farm', 'screenshot'],
      coverImage: '/images/farm1.png',
      content: 'Full description of first farm screenshot.',
    });
  });

  it('gives items[1] with coverImage=undefined', () => {
    const items = loadGalleryItems(TEST_DIR);
    expect(items[1]?.coverImage).toBeUndefined();
  });

  it('gives [] for nonexistent path', () => {
    const items = loadGalleryItems('/nonexistent/path');
    expect(items).toEqual([]);
  });

  it('throws "gallery.json must be an array" for non-array JSON', () => {
    const badDir = path.join(__dirname, 'test-gallery-bad');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'gallery.json'),
      JSON.stringify({ not: 'array' })
    );
    try {
      expect(() => loadGalleryItems(badDir)).toThrow(
        'gallery.json must be an array'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });

  it('throws for empty slug', () => {
    const badDir = path.join(__dirname, 'test-gallery-empty-slug');
    fs.mkdirSync(badDir, { recursive: true });
    fs.writeFileSync(
      path.join(badDir, 'gallery.json'),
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
      expect(() => loadGalleryItems(badDir)).toThrow(
        'missing or invalid required field: slug'
      );
    } finally {
      fs.rmSync(badDir, { recursive: true, force: true });
    }
  });
});

describe('getGalleryItemBySlug', () => {
  let items: GalleryItem[];

  beforeAll(() => {
    items = loadGalleryItems(TEST_DIR);
  });

  it('gives item with title="Farm Screenshot 1" for slug="farm-screenshot-1"', () => {
    const item = getGalleryItemBySlug(items, 'farm-screenshot-1');
    expect(item).toBeDefined();
    expect(item?.title).toBe('Farm Screenshot 1');
  });

  it('gives undefined for missing slug', () => {
    const item = getGalleryItemBySlug(items, 'missing');
    expect(item).toBeUndefined();
  });
});

describe('getAllGallerySlugs', () => {
  let items: GalleryItem[];

  beforeAll(() => {
    items = loadGalleryItems(TEST_DIR);
  });

  it('gives ["farm-screenshot-1","farm-screenshot-2"]', () => {
    const slugs = getAllGallerySlugs(items);
    expect(slugs).toEqual(['farm-screenshot-1', 'farm-screenshot-2']);
  });
});
