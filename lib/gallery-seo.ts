import { type GalleryItem } from './gallery';

export function generateGalleryItemJsonLd(
  item: GalleryItem,
  siteUrl: string
): object {
  const baseUrl = siteUrl.replace(/\/$/, '');
  const itemUrl = `${baseUrl}/gallery/${item.slug}`;
  const imageUrl = item.coverImage
    ? /^https?:\/\//.test(item.coverImage)
      ? item.coverImage
      : new URL(item.coverImage, baseUrl + '/').href
    : undefined;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    name: item.title,
    description: item.excerpt,
    datePublished: item.date,
    url: itemUrl,
    author: {
      '@type': 'Person',
      name: 'Farm 3j',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Farm 3j',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/placeholder-logo.png`,
      },
    },
    keywords: item.tags.join(', '),
  };

  if (imageUrl) {
    jsonLd.contentUrl = imageUrl;
    jsonLd.image = imageUrl;
  }

  return jsonLd;
}
