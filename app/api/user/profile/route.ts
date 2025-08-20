import { type NextRequest, NextResponse } from "next/server"
import dbConnect from "@/lib/mongoose"
import User from "@/models/User"
import { verifyToken, hashPassword } from "@/lib/auth"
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
  const user = await User.findById(decoded.userId).select("-password")
  return user
}

export async function GET(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: user,
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Get profile error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getUserFromToken(request)
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const updates = await request.json()
    const { password, ...otherUpdates } = updates

    // If password is being updated, hash it
    if (password) {
      otherUpdates.password = await hashPassword(password)
    }

    const updatedUser = await User.findByIdAndUpdate(user._id, otherUpdates, { new: true, runValidators: true }).select(
      "-password",
    )

    return NextResponse.json<ApiResponse>(
      {
        success: true,
        data: updatedUser,
        message: "Profile updated successfully",
      },
      { status: 200 },
    )
  } catch (error: any) {
    console.error("Update profile error:", error)
    return NextResponse.json<ApiResponse>({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
