import { NextRequest } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import File from '@/models/File'
import {
  successResponse,
  errorResponse,
  notFoundResponse,
  serverErrorResponse,
} from '@/lib/apiResponse'
import { deleteRepositoryDir } from '@/lib/fileUtils'

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/repositories/:id - Get repository details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const repository = await Repository.findById(params.id)

    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    // Get file tree
    const files = await File.find({
      repositoryId: params.id,
      isDeleted: false,
    }).select('filename filepath fileSize fileExtension createdAt')

    return successResponse({
      ...repository.toObject(),
      files,
    })
  } catch (error) {
    console.error('Error fetching repository:', error)
    return serverErrorResponse('Failed to fetch repository')
  }
}

// PUT /api/repositories/:id - Update repository
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const body = await request.json()
    const { name, displayName, description, isPublic, tags } = body

    const repository = await Repository.findById(params.id)

    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    // Validate name if changed
    if (name && name !== repository.name) {
      const nameRegex = /^[a-z0-9-_]+$/
      if (!nameRegex.test(name.toLowerCase())) {
        return errorResponse(
          'VALIDATION_ERROR',
          'Repository name can only contain lowercase letters, numbers, hyphens, and underscores',
          400
        )
      }

      // Check if new name already exists
      const existingRepo = await Repository.findOne({ name: name.toLowerCase() })
      if (existingRepo && existingRepo._id.toString() !== params.id) {
        return errorResponse('DUPLICATE_NAME', 'Repository name already exists', 409)
      }

      repository.name = name.toLowerCase()
    }

    if (displayName) repository.displayName = displayName
    if (description !== undefined) repository.description = description
    if (isPublic !== undefined) repository.isPublic = isPublic
    if (tags !== undefined) repository.tags = tags

    await repository.save()

    return successResponse(repository)
  } catch (error: any) {
    console.error('Error updating repository:', error)
    if (error.code === 11000) {
      return errorResponse('DUPLICATE_NAME', 'Repository name already exists', 409)
    }
    return serverErrorResponse('Failed to update repository')
  }
}

// DELETE /api/repositories/:id - Delete repository
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const repository = await Repository.findById(params.id)

    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    // Delete all files in repository
    await File.deleteMany({ repositoryId: params.id })

    // Delete repository
    await Repository.findByIdAndDelete(params.id)

    // Delete physical directory
    await deleteRepositoryDir(params.id)

    return successResponse({ message: 'Repository deleted successfully' })
  } catch (error) {
    console.error('Error deleting repository:', error)
    return serverErrorResponse('Failed to delete repository')
  }
}

