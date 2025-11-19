'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import ReactMarkdown from 'react-markdown'

interface File {
  _id: string
  filename: string
  filepath: string
  fileExtension: string
  mimeType: string
  fileSize: number
  version: number
  createdAt: string
  updatedAt: string
}

interface CodeViewerProps {
  file: File
  content: string
  repositoryId: string
}

export default function CodeViewer({ file, content, repositoryId }: CodeViewerProps) {
  const [copied, setCopied] = useState(false)
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview')

  const isMarkdown = file.fileExtension === '.md'
  const isImage = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'].includes(
    file.fileExtension.toLowerCase()
  )
  const isTextFile = file.mimeType.startsWith('text/') || [
    '.js', '.jsx', '.ts', '.tsx', '.json', '.html', '.css', '.py', '.java', '.go', '.rs'
  ].includes(file.fileExtension.toLowerCase())

  const getLanguage = () => {
    const ext = file.fileExtension.toLowerCase()
    const languageMap: Record<string, string> = {
      '.js': 'javascript',
      '.jsx': 'jsx',
      '.ts': 'typescript',
      '.tsx': 'tsx',
      '.py': 'python',
      '.java': 'java',
      '.go': 'go',
      '.rs': 'rust',
      '.rb': 'ruby',
      '.php': 'php',
      '.c': 'c',
      '.cpp': 'cpp',
      '.h': 'c',
      '.hpp': 'cpp',
      '.cs': 'csharp',
      '.html': 'html',
      '.css': 'css',
      '.scss': 'scss',
      '.sass': 'sass',
      '.json': 'json',
      '.xml': 'xml',
      '.yaml': 'yaml',
      '.yml': 'yaml',
      '.md': 'markdown',
      '.sh': 'bash',
      '.bash': 'bash',
      '.sql': 'sql',
    }
    return languageMap[ext] || 'text'
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const downloadFile = () => {
    const blob = new Blob([content], { type: file.mimeType })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = file.filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  return (
    <div>
      {/* Header */}
      <div className="bg-white rounded-lg shadow mb-4 p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Link
                href={`/repositories/${repositoryId}`}
                className="text-blue-600 hover:text-blue-800"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 19l-7-7m0 0l7-7m-7 7h18"
                  />
                </svg>
              </Link>
              <h1 className="text-2xl font-bold text-gray-900">{file.filename}</h1>
            </div>
            <p className="text-sm text-gray-500">{file.filepath}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
              <span>{formatBytes(file.fileSize)}</span>
              <span>Version {file.version}</span>
              <span>Updated {new Date(file.updatedAt).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={copyToClipboard}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
            <button
              onClick={downloadFile}
              className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Download
            </button>
          </div>
        </div>

        {isMarkdown && (
          <div className="flex gap-2 border-t pt-4">
            <button
              onClick={() => setViewMode('preview')}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                viewMode === 'preview'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Preview
            </button>
            <button
              onClick={() => setViewMode('raw')}
              className={`px-3 py-1 rounded-md text-sm font-medium ${
                viewMode === 'raw'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Raw
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {isImage ? (
          <div className="p-8 flex justify-center">
            <img
              src={`/api/files/${file._id}/content`}
              alt={file.filename}
              className="max-w-full h-auto"
            />
          </div>
        ) : isMarkdown && viewMode === 'preview' ? (
          <div className="prose max-w-none p-8">
            <ReactMarkdown>{content}</ReactMarkdown>
          </div>
        ) : isTextFile ? (
          <SyntaxHighlighter
            language={getLanguage()}
            style={vscDarkPlus}
            showLineNumbers
            customStyle={{
              margin: 0,
              borderRadius: 0,
              fontSize: '14px',
            }}
          >
            {content}
          </SyntaxHighlighter>
        ) : (
          <div className="p-8 text-center text-gray-500">
            <p>Preview not available for this file type.</p>
            <p className="mt-2">Click "Download" to view the file.</p>
          </div>
        )}
      </div>
    </div>
  )
}
