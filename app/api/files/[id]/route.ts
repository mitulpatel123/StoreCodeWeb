import { NextRequest } from 'next/server'
import dbConnect from '@/lib/mongodb'
import File from '@/models/File'
import Repository from '@/models/Repository'
import { successResponse, notFoundResponse, serverErrorResponse } from '@/lib/apiResponse'
import { deleteFile } from '@/lib/fileUtils'

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/files/:id - Get file metadata
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const file = await File.findById(params.id).populate('repositoryId')

    if (!file || file.isDeleted) {
      return notFoundResponse('File not found')
    }

    return successResponse(file)
  } catch (error) {
    console.error('Error fetching file:', error)
    return serverErrorResponse('Failed to fetch file')
  }
}

// DELETE /api/files/:id - Delete file (soft delete)
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const file = await File.findById(params.id)

    if (!file || file.isDeleted) {
      return notFoundResponse('File not found')
    }

    // Soft delete
    file.isDeleted = true
    await file.save()

    // Update repository statistics
    const repository = await Repository.findById(file.repositoryId)
    if (repository) {
      const fileCount = await File.countDocuments({
        repositoryId: file.repositoryId,
        isDeleted: false,
      })

      const totalSizeResult = await File.aggregate([
        { $match: { repositoryId: file.repositoryId, isDeleted: false } },
        { $group: { _id: null, total: { $sum: '$fileSize' } } },
      ])

      const totalSize = totalSizeResult.length > 0 ? totalSizeResult[0].total : 0

      repository.fileCount = fileCount
      repository.totalSize = totalSize
      await repository.save()
    }

    return successResponse({ message: 'File deleted successfully' })
  } catch (error) {
    console.error('Error deleting file:', error)
    return serverErrorResponse('Failed to delete file')
  }
}

