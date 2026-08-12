import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://www.pedestrians.ca',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    {
      url: 'https://www.pedestrians.ca/about',
      lastModified: new Date(),
    },
    {
      url: 'https://www.pedestrians.ca/analysis',
      lastModified: new Date(),
    },
    {
      url: 'https://www.pedestrians.ca/news',
      lastModified: new Date(),
    },
  ]
}