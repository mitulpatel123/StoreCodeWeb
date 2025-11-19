import mongoose, { Document, Model, Schema } from 'mongoose'

export interface IRepository extends Document {
  name: string
  displayName: string
  description: string
  isPublic: boolean
  tags: string[]
  fileCount: number
  totalSize: number
  createdAt: Date
  updatedAt: Date
}

const RepositorySchema = new Schema<IRepository>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      match: /^[a-z0-9-_]+$/,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    tags: {
      type: [String],
      default: [],
    },
    fileCount: {
      type: Number,
      default: 0,
    },
    totalSize: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

// Create indexes for search and filtering
RepositorySchema.index({ name: 1 })
RepositorySchema.index({ isPublic: 1 })
RepositorySchema.index({ tags: 1 })
RepositorySchema.index({ createdAt: -1 })
RepositorySchema.index({ displayName: 'text', description: 'text' })

const Repository: Model<IRepository> =
  mongoose.models.Repository || mongoose.model<IRepository>('Repository', RepositorySchema)

export default Repository
