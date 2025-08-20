import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import Achievement from "@/models/Achievement"
import AchievementStats from "@/models/AchievementStats"
import { verifyToken } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

async function getUserFromToken(request: NextRequest) {
  const authHeader = request.headers.get("authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null
  }

  const token = authHeader.substring(7)
  const decoded = verifyToken(token)
  if (!decoded) {
    return null
  }

  await dbConnect()
  const user = await User.findById(decoded.userId)
  return user
}

async function updateUserStats(userId: string) {
  const achievements = await Achievement.find({ userId })

  const stats = {
    totalPublications: 0,
    totalPatents: 0,
    totalAwards: 0,
    totalConferencePapers: 0,
    totalResearchProjects: 0,
    totalCertificates: 0,
    totalWorkshops: 0,
    totalSeminars: 0,
    totalBookChapters: 0,
    totalOther: 0,
  }

  achievements.forEach((achievement) => {
    switch (achievement.type) {
      case "publication":
        stats.totalPublications++
        break
      case "patent":
        stats.totalPatents++
        break
      case "award":
        stats.totalAwards++
        break
      case "conference":
        stats.totalConferencePapers++
        break
      case "research_project":
        stats.totalResearchProjects++
        break
      case "certificate":
        stats.totalCertificates++
        break
      case "workshop":
        stats.totalWorkshops++
        break
      case "seminar":
        stats.totalSeminars++
        break
      case "book_chapter":
        stats.totalBookChapters++
        break
      default:
        stats.totalOther++
    }
  })

  await AchievementStats.findOneAndUpdate({ userId }, { ...stats, lastUpdated: new Date() }, { upsert: true })
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const achievement = await Achievement.findOne({
      _id: params.id,
      userId: user._id,
    })

    if (!achievement) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Achievement not found" }, { status: 404 })
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: achievement,
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Get achievement error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const updates = await request.json()

    const achievement = await Achievement.findOneAndUpdate({ _id: params.id, userId: user._id }, updates, {
      new: true,
      runValidators: true,
    })

    if (!achievement) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Achievement not found" }, { status: 404 })
    }

    // Update user stats
    await updateUserStats(user._id.toString())

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: achievement,
        message: "Achievement updated successfully",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Update achievement error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const achievement = await Achievement.findOneAndDelete({
      _id: params.id,
      userId: user._id,
    })

    if (!achievement) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Achievement not found" }, { status: 404 })
    }

    // Update user stats
    await updateUserStats(user._id.toString())

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "Achievement deleted successfully",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Delete achievement error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
