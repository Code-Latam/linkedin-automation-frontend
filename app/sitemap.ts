import { MetadataRoute } from 'next';

export const dynamic = 'force-dynamic';

const baseUrl = 'https://www.meetingmaker.tech';

export default function sitemap(): MetadataRoute.Sitemap {
  // NOTE: blog URLs (blog.meetingmaker.tech) are intentionally NOT listed here.
  // The blog domain serves its own complete sitemap at
  // https://blog.meetingmaker.tech/sitemap.xml — duplicating them here only
  // risked drift (the old version fetched with limit=100 and silently dropped
  // newer articles).
  // /pricing is also intentionally omitted: it is a homepage section (/#pricing),
  // not a route — listing it produced 404s in Search Console.
  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/free-tools`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/install-extension`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/book-meeting`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/events`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/places-that-link-back-to-us`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.3,
    },
  ];
}