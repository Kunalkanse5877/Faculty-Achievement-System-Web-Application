import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    await dbConnect()

    const { email } = await request.json()

    // Validate required fields
    if (!email) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Email is required" }, { status: 400 })
    }

    // Find user by email
    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      // Don't reveal if user exists or not for security
      return NextResponse.json<ApiResponse>(
        {
          success: true,
          message: "If an account with this email exists, a password reset link has been sent",
        },
        { status: 200 },
      )
    }

    // TODO: Implement actual email sending logic here
    // For now, just return success message
    return NextResponse.json<ApiResponse>(
      {
        success: true,
        message: "If an account with this email exists, a password reset link has been sent",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Forgot password error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
