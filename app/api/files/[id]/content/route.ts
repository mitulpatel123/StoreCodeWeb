import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import dbConnect from '@/lib/mongodb'
import File from '@/models/File'
import { notFoundResponse, serverErrorResponse } from '@/lib/apiResponse'

interface RouteParams {
  params: {
    id: string
  }
}

// GET /api/files/:id/content - Get file content
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const file = await File.findById(params.id)

    if (!file || file.isDeleted) {
      return notFoundResponse('File not found')
    }

    // Read file from disk
    const content = await readFile(file.storagePath)

    // Set appropriate headers
    return new NextResponse(content, {
      headers: {
        'Content-Type': file.mimeType,
        'Content-Length': file.fileSize.toString(),
        'Cache-Control': 'public, max-age=31536000',
      },
    })
  } catch (error) {
    console.error('Error reading file:', error)
    return serverErrorResponse('Failed to read file')
  }
}
