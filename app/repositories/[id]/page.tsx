import { Metadata } from 'next'
import Link from 'next/link'
import FileTree from '@/components/FileTree'
import RepositoryHeader from '@/components/RepositoryHeader'

interface PageProps {
  params: {
    id: string
  }
}

async function getRepository(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'
  try {
    const res = await fetch(`${baseUrl}/api/repositories/${id}`, {
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = await res.json()
    return data.success ? data.data : null
  } catch (error) {
    console.error('Error fetching repository:', error)
    return null
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const repository = await getRepository(params.id)
  
  if (!repository) {
    return {
      title: 'Repository Not Found',
    }
  }

  return {
    title: `${repository.displayName} - CodeStore`,
    description: repository.description || 'Code repository',
  }
}

export default async function RepositoryPage({ params }: PageProps) {
  const repository = await getRepository(params.id)

  if (!repository) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Repository Not Found</h1>
          <p className="text-gray-600 mb-4">The repository you're looking for doesn't exist.</p>
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <RepositoryHeader repository={repository} />
        <FileTree repositoryId={params.id} files={repository.files || []} />
      </div>
    </main>
  )
}
