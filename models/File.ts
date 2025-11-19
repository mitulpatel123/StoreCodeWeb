import mongoose, { Document, Model, Schema, Types } from 'mongoose'

export interface IFile extends Document {
  repositoryId: Types.ObjectId
  filename: string
  filepath: string
  storagePath: string
  fileExtension: string
  mimeType: string
  fileSize: number
  version: number
  uploadedAt: Date
  updatedAt: Date
  tags: string[]
  isDeleted: boolean
  content?: string // For text files, stored for search indexing
}

const FileSchema = new Schema<IFile>(
  {
    repositoryId: {
      type: Schema.Types.ObjectId,
      ref: 'Repository',
      required: true,
      index: true,
    },
    filename: {
      type: String,
      required: true,
      trim: true,
    },
    filepath: {
      type: String,
      required: true,
      trim: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    fileExtension: {
      type: String,
      default: '',
    },
    mimeType: {
      type: String,
      default: 'application/octet-stream',
    },
    fileSize: {
      type: Number,
      required: true,
      default: 0,
    },
    version: {
      type: Number,
      default: 1,
    },
    tags: {
      type: [String],
      default: [],
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    content: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
)

// Create indexes
FileSchema.index({ repositoryId: 1, filepath: 1 }, { unique: true })
FileSchema.index({ repositoryId: 1, isDeleted: 1 })
FileSchema.index({ filename: 1 })
FileSchema.index({ fileExtension: 1 })
FileSchema.index({ tags: 1 })
FileSchema.index({ filename: 'text', filepath: 'text', content: 'text' })

const File: Model<IFile> = mongoose.models.File || mongoose.model<IFile>('File', FileSchema)

export default File

