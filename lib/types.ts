export interface User {
  _id: string
  name: string
  email: string
  username?: string
  profileImage?: string
  institution?: string
  department?: string
  designation?: string
  location?: string
  createdAt: string
  updatedAt: string
}

export interface Achievement {
  _id: string
  userId: string
  type:
    | "publication"
    | "patent"
    | "award"
    | "conference"
    | "research_project"
    | "certificate"
    | "workshop"
    | "seminar"
    | "book_chapter"
    | "other"
  title: string
  description?: string
  details?: string
  date: string
  status: "draft" | "published" | "completed" | "ongoing" | "pending"
  attachments: {
    filename: string
    url: string
    size: number
    mimeType: string
  }[]
  collaborators: {
    name: string
    email?: string
    institution?: string
  }[]
  tags: string[]
  venue?: string
  publisher?: string
  journalName?: string
  conferenceLocation?: string
  patentNumber?: string
  awardingBody?: string
  projectDuration?: string
  projectFunding?: number
  impactFactor?: number
  citationCount?: number
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

export interface AchievementStats {
  _id: string
  userId: string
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
  lastUpdated: string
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
  createdAt: string
  updatedAt: string
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  message?: string
  error?: string
}
