import { NextRequest } from 'next/server'
import dbConnect from '@/lib/mongodb'
import File from '@/models/File'
import Repository from '@/models/Repository'
import { successResponse, serverErrorResponse } from '@/lib/apiResponse'

export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const query = searchParams.get('query')
    const limit = parseInt(searchParams.get('limit') || '50')

    if (!query) {
      return successResponse([])
    }

    // Search in public repositories only
    const publicRepos = await Repository.find({ isPublic: true }).select('_id')
    const publicRepoIds = publicRepos.map((repo) => repo._id)

    // Perform text search
    const results = await File.find({
      $and: [
        { repositoryId: { $in: publicRepoIds } },
        { isDeleted: false },
        {
          $or: [
            { filename: { $regex: query, $options: 'i' } },
            { filepath: { $regex: query, $options: 'i' } },
            { content: { $regex: query, $options: 'i' } },
          ],
        },
      ],
    })
      .populate('repositoryId', 'displayName')
      .limit(limit)
      .select('filename filepath fileExtension repositoryId')

    return successResponse(results)
  } catch (error) {
    console.error('Search error:', error)
    return serverErrorResponse('Search failed')
  }
}

