import fs from 'fs/promises'
import path from 'path'
import crypto from 'crypto'

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads'

/**
 * Ensure upload directory exists
 */
export async function ensureUploadDir(): Promise<void> {
  try {
    await fs.access(UPLOAD_DIR)
  } catch {
    await fs.mkdir(UPLOAD_DIR, { recursive: true })
  }
}

/**
 * Create repository directory structure
 */
export async function createRepositoryDir(repositoryId: string): Promise<void> {
  const repoDir = path.join(UPLOAD_DIR, repositoryId)
  const currentDir = path.join(repoDir, 'current')
  const versionsDir = path.join(repoDir, 'versions')

  await fs.mkdir(currentDir, { recursive: true })
  await fs.mkdir(versionsDir, { recursive: true })
}

/**
 * Get repository directory path
 */
export function getRepositoryDir(repositoryId: string): string {
  return path.join(UPLOAD_DIR, repositoryId, 'current')
}

/**
 * Get versions directory path
 */
export function getVersionsDir(repositoryId: string): string {
  return path.join(UPLOAD_DIR, repositoryId, 'versions')
}

/**
 * Get full file path
 */
export function getFilePath(repositoryId: string, filepath: string): string {
  return path.join(getRepositoryDir(repositoryId), filepath)
}

/**
 * Get version file path
 */
export function getVersionPath(repositoryId: string, fileId: string, version: number): string {
  return path.join(getVersionsDir(repositoryId), `${fileId}_v${version}`)
}

/**
 * Ensure directory exists for file
 */
export async function ensureFileDir(fullPath: string): Promise<void> {
  const dir = path.dirname(fullPath)
  await fs.mkdir(dir, { recursive: true })
}

/**
 * Calculate file checksum (SHA-256)
 */
export async function calculateChecksum(filePath: string): Promise<string> {
  const fileBuffer = await fs.readFile(filePath)
  return crypto.createHash('sha256').update(fileBuffer).digest('hex')
}

/**
 * Check if file is text-based (for content indexing)
 */
export function isTextFile(mimeType: string, extension: string): boolean {
  const textMimeTypes = [
    'text/',
    'application/javascript',
    'application/json',
    'application/xml',
    'application/x-sh',
    'application/x-python',
  ]

  const textExtensions = [
    '.txt',
    '.md',
    '.js',
    '.ts',
    '.jsx',
    '.tsx',
    '.json',
    '.html',
    '.css',
    '.scss',
    '.sass',
    '.less',
    '.xml',
    '.yaml',
    '.yml',
    '.py',
    '.rb',
    '.php',
    '.java',
    '.c',
    '.cpp',
    '.h',
    '.hpp',
    '.go',
    '.rs',
    '.sh',
    '.bash',
    '.sql',
    '.env',
    '.config',
    '.conf',
  ]

  return (
    textMimeTypes.some((type) => mimeType.startsWith(type)) ||
    textExtensions.includes(extension.toLowerCase())
  )
}

/**
 * Read file content (for text files)
 */
export async function readFileContent(filePath: string): Promise<string | null> {
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    // Limit content size for indexing (100KB)
    return content.length > 102400 ? content.substring(0, 102400) : content
  } catch {
    return null
  }
}

/**
 * Delete file
 */
export async function deleteFile(filePath: string): Promise<void> {
  try {
    await fs.unlink(filePath)
  } catch (error) {
    // Ignore if file doesn't exist
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw error
    }
  }
}

/**
 * Copy file
 */
export async function copyFile(source: string, destination: string): Promise<void> {
  await ensureFileDir(destination)
  await fs.copyFile(source, destination)
}

/**
 * Delete repository directory
 */
export async function deleteRepositoryDir(repositoryId: string): Promise<void> {
  const repoDir = path.join(UPLOAD_DIR, repositoryId)
  try {
    await fs.rm(repoDir, { recursive: true, force: true })
  } catch (error) {
    console.error(`Error deleting repository directory: ${error}`)
  }
}

/**
 * Sanitize file path to prevent directory traversal
 */
export function sanitizeFilePath(filePath: string): string {
  // Remove any leading slashes or dots
  let sanitized = filePath.replace(/^[./\\]+/, '')
  // Remove any parent directory references
  sanitized = sanitized.replace(/\.\./g, '')
  // Normalize path separators
  sanitized = sanitized.replace(/\\/g, '/')
  return sanitized
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  return path.extname(filename).toLowerCase()
}

/**
 * Get directory size recursively
 */
export async function getDirectorySize(dirPath: string): Promise<number> {
  let size = 0

  try {
    const files = await fs.readdir(dirPath, { withFileTypes: true })

    for (const file of files) {
      const filePath = path.join(dirPath, file.name)

      if (file.isDirectory()) {
        size += await getDirectorySize(filePath)
      } else {
        const stats = await fs.stat(filePath)
        size += stats.size
      }
    }
  } catch (error) {
    console.error(`Error calculating directory size: ${error}`)
  }

  return size
}

/**
 * List files in directory recursively
 */
export async function listFilesRecursive(
  dirPath: string,
  basePath: string = ''
): Promise<Array<{ path: string; isDirectory: boolean }>> {
  const files: Array<{ path: string; isDirectory: boolean }> = []

  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true })

    for (const entry of entries) {
      const relativePath = basePath ? `${basePath}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        files.push({ path: relativePath, isDirectory: true })
        const subFiles = await listFilesRecursive(path.join(dirPath, entry.name), relativePath)
        files.push(...subFiles)
      } else {
        files.push({ path: relativePath, isDirectory: false })
      }
    }
  } catch (error) {
    console.error(`Error listing files: ${error}`)
  }

  return files
}
