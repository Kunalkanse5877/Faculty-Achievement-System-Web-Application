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

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Get user stats
    let stats = await AchievementStats.findOne({ userId: user._id })

    if (!stats) {
      // Create stats if they don't exist
      const achievements = await Achievement.find({ userId: user._id })

      const newStats = {
        userId: user._id,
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
        monthlyStats: [],
      }

      achievements.forEach((achievement) => {
        switch (achievement.type) {
          case "publication":
            newStats.totalPublications++
            break
          case "patent":
            newStats.totalPatents++
            break
          case "award":
            newStats.totalAwards++
            break
          case "conference":
            newStats.totalConferencePapers++
            break
          case "research_project":
            newStats.totalResearchProjects++
            break
          case "certificate":
            newStats.totalCertificates++
            break
          case "workshop":
            newStats.totalWorkshops++
            break
          case "seminar":
            newStats.totalSeminars++
            break
          case "book_chapter":
            newStats.totalBookChapters++
            break
          default:
            newStats.totalOther++
        }
      })

      stats = await AchievementStats.create(newStats)
    }

    // Get recent activities
    const recentAchievements = await Achievement.find({ userId: user._id })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("type title createdAt")
      .lean()

    const recentActivities = recentAchievements.map((achievement) => ({
      type: achievement.type,
      title: achievement.title,
      date: achievement.createdAt,
    }))

    // Generate monthly data for charts (last 6 months)
    const monthlyData = []
    const now = new Date()

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      const monthStr = date.toLocaleDateString("en-US", { month: "short" })

      // Get achievements for this month
      const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1)
      const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0)

      const monthlyAchievements = await Achievement.find({
        userId: user._id,
        createdAt: { $gte: startOfMonth, $lte: endOfMonth },
      })

      const monthData = {
        month: monthStr,
        Patent: 0,
        Publications: 0,
        Conference: 0,
      }

      monthlyAchievements.forEach((achievement) => {
        switch (achievement.type) {
          case "patent":
            monthData.Patent++
            break
          case "publication":
            monthData.Publications++
            break
          case "conference":
            monthData.Conference++
            break
        }
      })

      monthlyData.push(monthData)
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          stats,
          recentActivities,
          monthlyData,
        },
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Get analytics error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
