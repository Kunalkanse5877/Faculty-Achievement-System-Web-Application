import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import AchievementStats from "@/models/AchievementStats"
import { hashPassword, generateToken } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const { name, email, password } = await request.json()

    // Validate required fields
    if (!name || !email || !password) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Name, email, and password are required" },
        { status: 400 },
      )
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() })
    if (existingUser) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "User with this email already exists" },
        { status: 409 },
      )
    }

    // Hash password and create user
    const hashedPassword = await hashPassword(password)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
    })

    // Create initial stats record
    await AchievementStats.create({
      userId: user._id,
      monthlyStats: [],
    })

    // Generate token
    const token = generateToken(user._id.toString())

    // Return user data without password
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      username: user.username,
      profileImage: user.profileImage,
      institution: user.institution,
      department: user.department,
      designation: user.designation,
      location: user.location,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: { user: userData, token },
        message: "User registered successfully",
      },
      { status: 201 },
    )
  } catch (error: any) {
    console.error("Registration error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
