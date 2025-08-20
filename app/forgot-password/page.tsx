"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, User } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle password reset logic here
    console.log("Password reset for:", email)
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center p-4">
        <Link href="/login">
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <div className="w-full max-w-sm space-y-8">
          {/* Title */}
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-blue-600">Forgot Password?</h1>
            <p className="text-gray-700 text-base leading-relaxed">
              No worries! Enter your registered email address and we'll send you a link to reset your password.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="email"
                placeholder="Faculty Username/Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-medium rounded-xl"
            >
              Reset
            </Button>
          </form>

          {/* Back to Login */}
          <div className="text-center pt-8">
            <span className="text-gray-700 text-base">Remember password? </span>
            <Link href="/login" className="text-blue-600 text-base">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
