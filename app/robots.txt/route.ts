import { NextResponse } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'

export async function GET() {
  try {
    await dbConnect()

    const publicRepos = await Repository.find({ isPublic: true }).select('name updatedAt')

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

    const robotsTxt = `# robots.txt
User-agent: *
Allow: /
Allow: /repositories/*
Disallow: /api/
Disallow: /upload

# Public repositories
${publicRepos.map((repo) => `Allow: /repositories/${repo._id}`).join('\n')}

Sitemap: ${baseUrl}/sitemap.xml
`

    return new NextResponse(robotsTxt, {
      headers: {
        'Content-Type': 'text/plain',
      },
    })
  } catch (error) {
    console.error('Error generating robots.txt:', error)
    return new NextResponse('User-agent: *\nAllow: /', {
      headers: {
        'Content-Type': 'text/plain',
      },
    })
  }
}
