import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import File from '@/models/File'

export async function GET() {
  try {
    await dbConnect()

    const publicRepos = await Repository.find({ isPublic: true }).select('_id name updatedAt')
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

    let sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
`

    // Add public repositories
    for (const repo of publicRepos) {
      const lastMod = new Date(repo.updatedAt).toISOString()
      sitemap += `  <url>
    <loc>${baseUrl}/repositories/${repo._id}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
`

      // Add files from public repositories
      const files = await File.find({
        repositoryId: repo._id,
        isDeleted: false,
      }).select('_id updatedAt').limit(100) // Limit files per repo to avoid huge sitemaps

      for (const file of files) {
        const fileLastMod = new Date(file.updatedAt).toISOString()
        sitemap += `  <url>
    <loc>${baseUrl}/repositories/${repo._id}/files/${file._id}</loc>
    <lastmod>${fileLastMod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>
`
      }
    }

    sitemap += `</urlset>`

    return new NextResponse(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    })
  } catch (error) {
    console.error('Error generating sitemap:', error)
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
    const fallbackSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
  </url>
</urlset>`

    return new NextResponse(fallbackSitemap, {
      headers: {
        'Content-Type': 'application/xml',
      },
    })
  }
}

