import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://www.pedestrians.ca',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: 'https://www.pedestrians.ca/about',
      lastModified: new Date(),
    },
    {
      url: 'https://www.pedestrians.ca/projects',
      lastModified: new Date(),
    },
    {
      url: 'https://www.pedestrians.ca/contact',
      lastModified: new Date(),
    },
  ]
}