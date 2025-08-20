import mongoose, { Schema, type Document } from "mongoose"

export interface IAchievement extends Document {
  userId: mongoose.Types.ObjectId
  type: string
  title: string
  description?: string
  additionalDetails?: string
  filePath?: string
  createdAt: Date
  updatedAt: Date
}

const AchievementSchema = new Schema<IAchievement>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      required: [true, "Achievement type is required"],
      enum: [
        "publication",
        "patent",
        "award",
        "conference",
        "research_project",
        "certificate",
        "workshop",
        "seminar",
        "book_chapter",
        "other",
      ],
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    additionalDetails: {
      type: String,
      trim: true,
    },
    filePath: {
      type: String,
    },
  },
  {
    timestamps: true,
  },
)

export default mongoose.models.Achievement || mongoose.model<IAchievement>("Achievement", AchievementSchema)
