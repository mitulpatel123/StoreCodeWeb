'use client'

import { useState } from 'react'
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

interface RepositoryHeaderProps {
  repository: Repository
}

export default function RepositoryHeader({ repository }: RepositoryHeaderProps) {
  const [isPublic, setIsPublic] = useState(repository.isPublic)
  const [updating, setUpdating] = useState(false)

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const downloadRepository = () => {
    window.location.href = `/api/repositories/${repository._id}/download`
  }

  const toggleVisibility = async () => {
    try {
      setUpdating(true)
      const response = await fetch(`/api/repositories/${repository._id}/visibility`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublic: !isPublic }),
      })

      if (response.ok) {
        setIsPublic(!isPublic)
      }
    } catch (error) {
      console.error('Error updating visibility:', error)
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow mb-6 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <Link href="/" className="text-blue-600 hover:text-blue-800">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{repository.displayName}</h1>
            {isPublic ? (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                Public
              </span>
            ) : (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                Private
              </span>
            )}
          </div>
          {repository.description && (
            <p className="text-gray-600 mb-4">{repository.description}</p>
          )}
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center">
              <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              {repository.fileCount} files
            </span>
            <span>{formatBytes(repository.totalSize)}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button
            onClick={downloadRepository}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download ZIP
          </button>
          <button
            onClick={toggleVisibility}
            disabled={updating}
            className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
          >
            {updating ? 'Updating...' : isPublic ? 'Make Private' : 'Make Public'}
          </button>
        </div>
      </div>

      {repository.tags && repository.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {repository.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
            >
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
