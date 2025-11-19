import { Metadata } from 'next'
import Link from 'next/link'
import CodeViewer from '@/components/CodeViewer'

interface PageProps {
  params: {
    id: string
    fileId: string
  }
}

async function getFile(fileId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${baseUrl}/api/files/${fileId}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.success ? data.data : null
  } catch (error) {
    console.error('Error fetching file:', error)
    return null
  }
}

async function getFileContent(fileId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${baseUrl}/api/files/${fileId}/content`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const content = await res.text()
    return content
  } catch (error) {
    console.error('Error fetching file content:', error)
    return null
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const file = await getFile(params.fileId)
  
  if (!file) {
    return {
      title: 'File Not Found',
    }
  }

  return {
    title: `${file.filename} - CodeStore`,
    description: `View ${file.filename} in CodeStore`,
  }
}

export default async function FilePage({ params }: PageProps) {
  const file = await getFile(params.fileId)
  const content = file ? await getFileContent(params.fileId) : null

  if (!file || !content) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">File Not Found</h1>
          <p className="text-gray-600 mb-4">The file you're looking for doesn't exist.</p>
          <Link
            href={`/repositories/${params.id}`}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Repository
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <CodeViewer file={file} content={content} repositoryId={params.id} />
      </div>
    </main>
  )
}
