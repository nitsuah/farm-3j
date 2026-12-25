import fs from 'fs';
import path from 'path';

export interface GalleryItemMetadata {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
  coverImage?: string;
}

export interface GalleryItem extends GalleryItemMetadata {
  content: string;
}

export function loadGalleryItems(galleryDir: string): GalleryItem[] {
  // nosemgrep: javascript.lang.security.audit.path-traversal.path-join-resolve-traversal.path-join-resolve-traversal -- galleryDir is a content directory chosen by server code; no caller in this repo passes request input, and 'gallery.json' is a constant
  const filePath = path.join(galleryDir, 'gallery.json');
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const raw = fs.readFileSync(filePath, 'utf-8');
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) {
    throw new Error('gallery.json must be an array');
  }
  return data.map((item: unknown, index: number) => {
    const p = item as Record<string, unknown>;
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
          `gallery.json[${index}] missing or invalid required field: ${field}`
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

export function getGalleryItemBySlug(
  items: GalleryItem[],
  slug: string
): GalleryItem | undefined {
  return items.find(p => p.slug === slug);
}

export function getAllGallerySlugs(items: GalleryItem[]): string[] {
  return items.map(p => p.slug);
}
