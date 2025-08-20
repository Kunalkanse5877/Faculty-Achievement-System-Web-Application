import mongoose, { Schema, type Document } from "mongoose"

export interface IAchievementStats extends Document {
  userId: mongoose.Types.ObjectId
  totalPublications: number
  totalPatents: number
  totalAwards: number
  totalConferencePapers: number
  totalResearchProjects: number
  totalCertificates: number
  totalWorkshops: number
  totalSeminars: number
  totalBookChapters: number
  totalOther: number
  lastUpdated: Date
  monthlyStats: {
    month: string
    publications: number
    patents: number
    awards: number
    conferences: number
    researchProjects: number
    certificates: number
    workshops: number
    seminars: number
    bookChapters: number
    other: number
  }[]
  createdAt: Date
  updatedAt: Date
}

const AchievementStatsSchema = new Schema<IAchievementStats>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    totalPublications: {
      type: Number,
      default: 0,
    },
    totalPatents: {
      type: Number,
      default: 0,
    },
    totalAwards: {
      type: Number,
      default: 0,
    },
    totalConferencePapers: {
      type: Number,
      default: 0,
    },
    totalResearchProjects: {
      type: Number,
      default: 0,
    },
    totalCertificates: {
      type: Number,
      default: 0,
    },
    totalWorkshops: {
      type: Number,
      default: 0,
    },
    totalSeminars: {
      type: Number,
      default: 0,
    },
    totalBookChapters: {
      type: Number,
      default: 0,
    },
    totalOther: {
      type: Number,
      default: 0,
    },
    lastUpdated: {
      type: Date,
      default: Date.now,
    },
    monthlyStats: [
      {
        month: String,
        publications: { type: Number, default: 0 },
        patents: { type: Number, default: 0 },
        awards: { type: Number, default: 0 },
        conferences: { type: Number, default: 0 },
        researchProjects: { type: Number, default: 0 },
        certificates: { type: Number, default: 0 },
        workshops: { type: Number, default: 0 },
        seminars: { type: Number, default: 0 },
        bookChapters: { type: Number, default: 0 },
        other: { type: Number, default: 0 },
      },
    ],
  },
  {
    timestamps: true,
  },
)

export default mongoose.models.AchievementStats ||
  mongoose.model<IAchievementStats>("AchievementStats", AchievementStatsSchema)
