import { NextRequest } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import { successResponse, errorResponse, serverErrorResponse } from '@/lib/apiResponse'
import { createRepositoryDir, ensureUploadDir } from '@/lib/fileUtils'

// GET /api/repositories - List all repositories
export async function GET(request: NextRequest) {
  try {
    await dbConnect()

    const { searchParams } = new URL(request.url)
    const isPublic = searchParams.get('isPublic')
    const tags = searchParams.get('tags')
    const sort = searchParams.get('sort') || 'createdAt'
    const order = searchParams.get('order') || 'desc'

    const filter: any = {}

    if (isPublic !== null) {
      filter.isPublic = isPublic === 'true'
    }

    if (tags) {
      const tagArray = tags.split(',')
      filter.tags = { $in: tagArray }
    }

    const sortObj: any = {}
    sortObj[sort] = order === 'desc' ? -1 : 1

    const repositories = await Repository.find(filter).sort(sortObj)

    return successResponse(repositories)
  } catch (error) {
    console.error('Error fetching repositories:', error)
    return serverErrorResponse('Failed to fetch repositories')
  }
}

// POST /api/repositories - Create new repository
export async function POST(request: NextRequest) {
  try {
    await dbConnect()
    await ensureUploadDir()

    const body = await request.json()
    const { name, displayName, description, isPublic, tags } = body

    // Validation
    if (!name || !displayName) {
      return errorResponse('VALIDATION_ERROR', 'Name and display name are required', 400)
    }

    // Validate name format (alphanumeric, hyphens, underscores only)
    const nameRegex = /^[a-z0-9-_]+$/
    if (!nameRegex.test(name.toLowerCase())) {
      return errorResponse(
        'VALIDATION_ERROR',
        'Repository name can only contain lowercase letters, numbers, hyphens, and underscores',
        400
      )
    }

    // Check if repository name already exists
    const existingRepo = await Repository.findOne({ name: name.toLowerCase() })
    if (existingRepo) {
      return errorResponse('DUPLICATE_NAME', 'Repository name already exists', 409)
    }

    // Create repository
    const repository = new Repository({
      name: name.toLowerCase(),
      displayName,
      description: description || '',
      isPublic: isPublic || false,
      tags: tags || [],
      fileCount: 0,
      totalSize: 0,
    })

    await repository.save()

    // Create physical directory structure
    await createRepositoryDir(repository._id.toString())

    return successResponse(repository, 201)
  } catch (error: any) {
    console.error('Error creating repository:', error)
    if (error.code === 11000) {
      return errorResponse('DUPLICATE_NAME', 'Repository name already exists', 409)
    }
    return serverErrorResponse('Failed to create repository')
  }
}
