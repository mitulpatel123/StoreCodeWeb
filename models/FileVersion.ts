import mongoose, { Document, Model, Schema, Types } from 'mongoose'

export interface IFileVersion extends Document {
  fileId: Types.ObjectId
  versionNumber: number
  storagePath: string
  fileSize: number
  changeDescription: string
  checksum: string
  createdAt: Date
}

const FileVersionSchema = new Schema<IFileVersion>(
  {
    fileId: {
      type: Schema.Types.ObjectId,
      ref: 'File',
      required: true,
      index: true,
    },
    versionNumber: {
      type: Number,
      required: true,
    },
    storagePath: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    changeDescription: {
      type: String,
      default: '',
    },
    checksum: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Create compound index for file versions
FileVersionSchema.index({ fileId: 1, versionNumber: 1 }, { unique: true })
FileVersionSchema.index({ createdAt: -1 })

const FileVersion: Model<IFileVersion> =
  mongoose.models.FileVersion || mongoose.model<IFileVersion>('FileVersion', FileVersionSchema)

export default FileVersion
