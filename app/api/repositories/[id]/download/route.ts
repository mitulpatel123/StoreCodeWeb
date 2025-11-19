import { NextRequest, NextResponse } from 'next/server'
import archiver from 'archiver'
import { createReadStream } from 'fs'
import { Readable } from 'stream'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import File from '@/models/File'
import { notFoundResponse, serverErrorResponse } from '@/lib/apiResponse'

interface RouteParams {
  params: {
    id: string
  }
}

export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const repository = await Repository.findById(params.id)
    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    const files = await File.find({
      repositoryId: params.id,
      isDeleted: false,
    })

    if (files.length === 0) {
      return notFoundResponse('No files in repository')
    }

    // Create a zip archive
    const archive = archiver('zip', {
      zlib: { level: 9 }, // Maximum compression
    })

    // Handle archiver errors
    archive.on('error', (err) => {
      console.error('Archive error:', err)
      throw err
    })

    // Add files to archive
    for (const file of files) {
      try {
        const fileStream = createReadStream(file.storagePath)
        archive.append(fileStream, { name: file.filepath })
      } catch (error) {
        console.error(`Error adding file ${file.filepath}:`, error)
        // Continue with other files
      }
    }

    // Finalize the archive
    archive.finalize()

    // Convert archive to web stream
    const webStream = Readable.toWeb(archive as any) as ReadableStream

    return new NextResponse(webStream, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': `attachment; filename="${repository.name}.zip"`,
      },
    })
  } catch (error) {
    console.error('Error creating repository archive:', error)
    return serverErrorResponse('Failed to create repository archive')
  }
}

