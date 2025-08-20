import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import { verifyPassword, generateToken } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const { email, password } = await request.json()

    // Validate required fields
    if (!email || !password) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: "Email and password are required" },
        { status: 400 },
      )
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Invalid email or password" }, { status: 401 })
    }

    // Verify password
    const isPasswordValid = await verifyPassword(password, user.password)
    if (!isPasswordValid) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Invalid email or password" }, { status: 401 })
    }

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
        message: "Login successful",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Login error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
