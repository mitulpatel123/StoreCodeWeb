import { NextRequest } from 'next/server'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import { successResponse, notFoundResponse, serverErrorResponse } from '@/lib/apiResponse'

interface RouteParams {
  params: {
    id: string
  }
}

// PATCH /api/repositories/:id/visibility - Toggle public/private
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const body = await request.json()
    const { isPublic } = body

    if (isPublic === undefined) {
      return serverErrorResponse('isPublic field is required')
    }

    const repository = await Repository.findById(params.id)

    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    repository.isPublic = isPublic
    await repository.save()

    return successResponse(repository)
  } catch (error) {
    console.error('Error updating repository visibility:', error)
    return serverErrorResponse('Failed to update repository visibility')
  }
}
