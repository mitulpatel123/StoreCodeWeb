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

// GET /api/files/:id/download - Download file
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const file = await File.findById(params.id)

    if (!file || file.isDeleted) {
      return notFoundResponse('File not found')
    }

    // Read file from disk
    const content = await readFile(file.storagePath)

    // Set download headers
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(file.filename)}"`,
        'Content-Length': file.fileSize.toString(),
      },
    })
  } catch (error) {
    console.error('Error downloading file:', error)
    return serverErrorResponse('Failed to download file')
  }
}
