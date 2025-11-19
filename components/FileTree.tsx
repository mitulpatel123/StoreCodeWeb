'use client'

import { useState } from 'react'
import Link from 'next/link'

interface FileItem {
  _id: string
  filename: string
  filepath: string
  fileSize: number
  fileExtension: string
  createdAt: string
}

interface FileTreeProps {
  repositoryId: string
  files: FileItem[]
}

interface TreeNode {
  name: string
  path: string
  isDirectory: boolean
  children: TreeNode[]
  file?: FileItem
}

export default function FileTree({ repositoryId, files }: FileTreeProps) {
  const [expandedDirs, setExpandedDirs] = useState<Set<string>>(new Set(['/']))

  const buildTree = (files: FileItem[]): TreeNode => {
    const root: TreeNode = {
      name: 'root',
      path: '/',
      isDirectory: true,
      children: [],
    }

    files.forEach((file) => {
      const parts = file.filepath.split('/')
      let currentNode = root

      parts.forEach((part, index) => {
        if (!part) return

        const isLastPart = index === parts.length - 1
        const currentPath = parts.slice(0, index + 1).join('/')

        let childNode = currentNode.children.find((child) => child.name === part)

        if (!childNode) {
          childNode = {
            name: part,
            path: currentPath,
            isDirectory: !isLastPart,
            children: [],
            file: isLastPart ? file : undefined,
          }
          currentNode.children.push(childNode)
        }

        currentNode = childNode
      })
    })

    // Sort: directories first, then alphabetically
    const sortNodes = (nodes: TreeNode[]) => {
      nodes.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1
        if (!a.isDirectory && b.isDirectory) return 1
        return a.name.localeCompare(b.name)
      })
      nodes.forEach((node) => {
        if (node.children.length > 0) {
          sortNodes(node.children)
        }
      })
    }

    sortNodes(root.children)
    return root
  }

  const toggleDirectory = (path: string) => {
    const newExpanded = new Set(expandedDirs)
    if (newExpanded.has(path)) {
      newExpanded.delete(path)
    } else {
      newExpanded.add(path)
    }
    setExpandedDirs(newExpanded)
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (extension: string) => {
    const ext = extension.toLowerCase()
    if (['.js', '.jsx', '.ts', '.tsx'].includes(ext)) {
      return '📜'
    } else if (['.json', '.xml', '.yaml', '.yml'].includes(ext)) {
      return '📋'
    } else if (['.md', '.txt'].includes(ext)) {
      return '📝'
    } else if (['.css', '.scss', '.sass', '.less'].includes(ext)) {
      return '🎨'
    } else if (['.html', '.htm'].includes(ext)) {
      return '🌐'
    } else if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.ico'].includes(ext)) {
      return '🖼️'
    } else if (['.py'].includes(ext)) {
      return '🐍'
    } else if (['.java'].includes(ext)) {
      return '☕'
    } else if (['.go'].includes(ext)) {
      return '🔷'
    } else if (['.rs'].includes(ext)) {
      return '🦀'
    }
    return '📄'
  }

  const renderNode = (node: TreeNode, level: number = 0): JSX.Element[] => {
    const elements: JSX.Element[] = []

    if (node.isDirectory) {
      const isExpanded = expandedDirs.has(node.path)

      if (node.path !== '/') {
        elements.push(
          <div
            key={node.path}
            className="flex items-center py-1 px-2 hover:bg-gray-100 rounded cursor-pointer"
            style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
            onClick={() => toggleDirectory(node.path)}
          >
            <svg
              className={`w-4 h-4 mr-2 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <span className="mr-2">📁</span>
            <span className="font-medium text-gray-900">{node.name}</span>
          </div>
        )
      }

      if (isExpanded || node.path === '/') {
        node.children.forEach((child) => {
          elements.push(...renderNode(child, node.path === '/' ? level : level + 1))
        })
      }
    } else if (node.file) {
      elements.push(
        <Link
          key={node.path}
          href={`/repositories/${repositoryId}/files/${node.file._id}`}
          className="flex items-center py-1 px-2 hover:bg-gray-100 rounded"
          style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        >
          <span className="mr-2">{getFileIcon(node.file.fileExtension)}</span>
          <span className="flex-1 text-gray-700 hover:text-blue-600">{node.name}</span>
          <span className="text-xs text-gray-500 ml-2">{formatBytes(node.file.fileSize)}</span>
        </Link>
      )
    }

    return elements
  }

  const tree = buildTree(files)

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">Files</h2>
      </div>
      <div className="p-4">
        {files.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No files in this repository yet.</p>
          </div>
        ) : (
          <div className="space-y-0.5">{renderNode(tree)}</div>
        )}
      </div>
    </div>
  )
}
