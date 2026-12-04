import { type Post } from './blog';

export function generateBlogPostJsonLd(post: Post, siteUrl: string): object {
  const baseUrl = siteUrl.replace(/\/$/, '');
  const postUrl = `${baseUrl}/blog/${post.slug}`;
  const imageUrl = post.coverImage
    ? post.coverImage.startsWith('http')
      ? post.coverImage
      : new URL(post.coverImage, baseUrl + '/').href
    : undefined;

  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    datePublished: post.date,
    description: post.excerpt,
    articleBody: post.content,
    url: postUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': postUrl,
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
        url: `${baseUrl}/placeholder-logo.png`,
      },
    },
    keywords: post.tags.join(', '),
  };

  if (imageUrl) {
    jsonLd.image = imageUrl;
  }

  return jsonLd;
}
