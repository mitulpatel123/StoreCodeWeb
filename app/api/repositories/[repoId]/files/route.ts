import { NextRequest } from 'next/server'
import { writeFile } from 'fs/promises'
import path from 'path'
import dbConnect from '@/lib/mongodb'
import Repository from '@/models/Repository'
import File from '@/models/File'
import FileVersion from '@/models/FileVersion'
import {
  successResponse,
  notFoundResponse,
  serverErrorResponse,
  validationErrorResponse,
} from '@/lib/apiResponse'
import {
  getFilePath,
  ensureFileDir,
  sanitizeFilePath,
  getFileExtension,
  calculateChecksum,
  isTextFile,
  readFileContent,
  getVersionPath,
  copyFile,
} from '@/lib/fileUtils'
import mime from 'mime-types'

interface RouteParams {
  params: {
    repoId: string
  }
}

// GET /api/repositories/:repoId/files - List files in repository
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const repository = await Repository.findById(params.repoId)
    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    const files = await File.find({
      repositoryId: params.repoId,
      isDeleted: false,
    }).sort({ filepath: 1 })

    return successResponse(files)
  } catch (error) {
    console.error('Error fetching files:', error)
    return serverErrorResponse('Failed to fetch files')
  }
}

// POST /api/repositories/:repoId/files - Upload files
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    await dbConnect()

    const repository = await Repository.findById(params.repoId)
    if (!repository) {
      return notFoundResponse('Repository not found')
    }

    const formData = await request.formData()
    const files = formData.getAll('files') as File[]
    const paths = formData.getAll('paths') as string[]

    if (!files || files.length === 0) {
      return validationErrorResponse('No files provided')
    }

    const uploadedFiles: any[] = []
    const errors: any[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const relativePath = paths[i] || file.name

      try {
        // Sanitize file path
        const sanitizedPath = sanitizeFilePath(relativePath)
        const fullPath = getFilePath(params.repoId, sanitizedPath)

        // Create directory if needed
        await ensureFileDir(fullPath)

        // Write file to disk
        const bytes = await file.arrayBuffer()
        const buffer = Buffer.from(bytes)
        await writeFile(fullPath, buffer)

        // Get file metadata
        const extension = getFileExtension(file.name)
        const mimeType = mime.lookup(file.name) || 'application/octet-stream'
        const fileSize = buffer.length
        const checksum = await calculateChecksum(fullPath)

        // Read content if text file (for search indexing)
        let content = ''
        if (isTextFile(mimeType, extension)) {
          const fileContent = await readFileContent(fullPath)
          content = fileContent || ''
        }

        // Check if file already exists
        let existingFile = await File.findOne({
          repositoryId: params.repoId,
          filepath: sanitizedPath,
        })

        if (existingFile) {
          // Create new version
          const versionPath = getVersionPath(
            params.repoId,
            existingFile._id.toString(),
            existingFile.version
          )
          await copyFile(fullPath, versionPath)

          // Save version record
          await FileVersion.create({
            fileId: existingFile._id,
            versionNumber: existingFile.version,
            storagePath: versionPath,
            fileSize: existingFile.fileSize,
            checksum: checksum,
            changeDescription: 'File updated',
          })

          // Update existing file
          existingFile.fileSize = fileSize
          existingFile.version += 1
          existingFile.content = content
          existingFile.updatedAt = new Date()
          await existingFile.save()

          uploadedFiles.push(existingFile)
        } else {
          // Create new file record
          const newFile = new File({
            repositoryId: params.repoId,
            filename: path.basename(sanitizedPath),
            filepath: sanitizedPath,
            storagePath: fullPath,
            fileExtension: extension,
            mimeType: mimeType,
            fileSize: fileSize,
            version: 1,
            content: content,
          })

          await newFile.save()

          // Create initial version
          const versionPath = getVersionPath(params.repoId, newFile._id.toString(), 1)
          await copyFile(fullPath, versionPath)

          await FileVersion.create({
            fileId: newFile._id,
            versionNumber: 1,
            storagePath: versionPath,
            fileSize: fileSize,
            checksum: checksum,
            changeDescription: 'Initial upload',
          })

          uploadedFiles.push(newFile)
        }
      } catch (error) {
        console.error(`Error uploading file ${relativePath}:`, error)
        errors.push({
          file: relativePath,
          error: error instanceof Error ? error.message : 'Upload failed',
        })
      }
    }

    // Update repository statistics
    const fileCount = await File.countDocuments({
      repositoryId: params.repoId,
      isDeleted: false,
    })

    const totalSizeResult = await File.aggregate([
      { $match: { repositoryId: repository._id, isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$fileSize' } } },
    ])

    const totalSize = totalSizeResult.length > 0 ? totalSizeResult[0].total : 0

    repository.fileCount = fileCount
    repository.totalSize = totalSize
    await repository.save()

    return successResponse({
      uploaded: uploadedFiles,
      errors: errors.length > 0 ? errors : undefined,
      count: uploadedFiles.length,
    })
  } catch (error) {
    console.error('Error uploading files:', error)
    return serverErrorResponse('Failed to upload files')
  }
}

