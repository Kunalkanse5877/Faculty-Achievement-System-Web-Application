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

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const type = searchParams.get("type")
    const search = searchParams.get("search")

    const query: any = { userId: user._id }

    if (type) {
      query.type = type
    }

    if (search) {
      query.$or = [{ title: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    const skip = (page - 1) * limit

    const achievements = await Achievement.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean()

    const total = await Achievement.countDocuments(query)

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: {
          achievements,
          pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
          },
        },
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Get achievements error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] POST /api/achievements called")

    const user = await getUserFromToken(request)
    console.log("[v0] User from token:", !!user)

    if (!user) {
      console.log("[v0] Unauthorized - no valid user")
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const achievementData = await request.json()
    console.log("[v0] Achievement data received:", achievementData)

    const achievement = await Achievement.create({
      ...achievementData,
      userId: user._id,
    })

    console.log("[v0] Achievement created:", achievement._id)

    // Update user stats
    await updateUserStats(user._id.toString())
    console.log("[v0] User stats updated")

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: achievement,
        message: "Achievement created successfully",
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("[v0] Create achievement error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
