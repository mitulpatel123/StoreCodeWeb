'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Repository {
  _id: string
  name: string
  displayName: string
  description: string
  isPublic: boolean
  tags: string[]
  fileCount: number
  totalSize: number
  createdAt: string
  updatedAt: string
}

export default function RepositoryList() {
  const [repositories, setRepositories] = useState<Repository[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'public' | 'private'>('all')
  const [sortBy, setSortBy] = useState<'createdAt' | 'name' | 'fileCount'>('createdAt')

  useEffect(() => {
    fetchRepositories()
  }, [filter, sortBy])

  const fetchRepositories = async () => {
    try {
      setLoading(true)
      let url = '/api/repositories?'
      
      if (filter !== 'all') {
        url += `isPublic=${filter === 'public'}&`
      }
      
      url += `sort=${sortBy}&order=desc`

      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        setRepositories(data.data)
      }
    } catch (error) {
      console.error('Error fetching repositories:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-4 items-center">
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilter('public')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filter === 'public'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Public
          </button>
          <button
            onClick={() => setFilter('private')}
            className={`px-3 py-1 rounded-md text-sm font-medium ${
              filter === 'private'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            Private
          </button>
        </div>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as any)}
          className="px-3 py-1 rounded-md text-sm border border-gray-300 bg-white"
        >
          <option value="createdAt">Recently Created</option>
          <option value="name">Name</option>
          <option value="fileCount">File Count</option>
        </select>
      </div>

      {repositories.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <h3 className="mt-2 text-sm font-medium text-gray-900">No repositories</h3>
          <p className="mt-1 text-sm text-gray-500">Get started by creating a new repository.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {repositories.map((repo) => (
            <Link
              key={repo._id}
              href={`/repositories/${repo._id}`}
              className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6"
            >
              <div className="flex items-start justify-between">
                <h3 className="text-lg font-semibold text-gray-900 truncate">
                  {repo.displayName}
                </h3>
                {repo.isPublic ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Public
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    Private
                  </span>
                )}
              </div>

              <p className="mt-2 text-sm text-gray-500 line-clamp-2">
                {repo.description || 'No description'}
              </p>

              <div className="mt-4 flex items-center text-sm text-gray-500">
                {repo.fileCount} files • {formatBytes(repo.totalSize)}
              </div>

              {repo.tags && repo.tags.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {repo.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-4 text-xs text-gray-500">
                Updated {formatDate(repo.updatedAt)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
