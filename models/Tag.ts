import mongoose, { Document, Model, Schema } from 'mongoose'

export interface ITag extends Document {
  name: string
  color: string
  usageCount: number
  createdAt: Date
}

const TagSchema = new Schema<ITag>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    color: {
      type: String,
      required: true,
      default: '#3B82F6', // Default blue color
      match: /^#[0-9A-Fa-f]{6}$/,
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
)

// Create index
TagSchema.index({ name: 1 })
TagSchema.index({ usageCount: -1 })

const Tag: Model<ITag> = mongoose.models.Tag || mongoose.model<ITag>('Tag', TagSchema)

export default Tag
