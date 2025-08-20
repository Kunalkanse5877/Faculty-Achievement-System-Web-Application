"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowLeft, User, Upload, Home, Search, BarChart3, Edit, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function AddAchievementPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    type: "",
    title: "",
    description: "",
    additionalDetails: "",
    file: null as File | null,
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const achievementTypes = [
    "Journal Publication",
    "Conference Paper",
    "Patent",
    "Award",
    "Book Chapter",
    "Research Project",
    "Certificate",
    "Workshop",
    "Seminar",
  ]

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const token = localStorage.getItem("token")
      console.log("[v0] Token found:", !!token)

      if (!token) {
        console.log("[v0] No token found, redirecting to login")
        router.push("/login")
        return
      }

      // Map display names to API values
      const typeMapping: { [key: string]: string } = {
        "Journal Publication": "publication",
        "Conference Paper": "conference",
        Patent: "patent",
        Award: "award",
        "Book Chapter": "book_chapter",
        "Research Project": "research_project",
        Certificate: "certificate",
        Workshop: "workshop",
        Seminar: "seminar",
      }

      const achievementData = {
        type: typeMapping[formData.type] || formData.type.toLowerCase().replace(" ", "_"),
        title: formData.title,
        description: formData.description,
        additionalDetails: formData.additionalDetails,
      }

      console.log("[v0] Submitting achievement data:", achievementData)

      const response = await fetch("/api/achievements", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(achievementData),
      })

      console.log("[v0] Response status:", response.status)

      const result = await response.json()
      console.log("[v0] Response data:", result)

      if (result.success) {
        console.log("[v0] Achievement created successfully")
        router.push("/achievements")
      } else {
        console.log("[v0] Error creating achievement:", result.error)
        setError(result.error || "Failed to create achievement")
      }
    } catch (err) {
      console.log("[v0] Network error:", err)
      setError("Network error. Please try again.")
      console.error("Submit error:", err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null
    setFormData((prev) => ({ ...prev, file }))
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <Link href="/achievements">
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </Link>
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-blue-600">Faculty Achievement's</h1>
          <p className="text-gray-600">Add your new achievements.</p>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">{error}</div>}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Achievement Type */}
          <Select value={formData.type} onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}>
            <SelectTrigger className="w-full py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700">
              <SelectValue placeholder="Achievement type" />
            </SelectTrigger>
            <SelectContent>
              {achievementTypes.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Title */}
          <Input
            type="text"
            placeholder="Title"
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            className="py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
            required
          />

          {/* Description */}
          <Textarea
            placeholder="Description"
            value={formData.description}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            className="py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500 min-h-[80px]"
            required
          />

          {/* File Upload */}
          <div className="relative">
            <input
              type="file"
              id="file-upload"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />
            <div className="bg-blue-50 border-2 border-blue-200 border-dashed rounded-xl p-8 text-center hover:bg-blue-100 transition-colors">
              <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-600">{formData.file ? formData.file.name : "Click to upload File"}</p>
            </div>
          </div>

          {/* Additional Details */}
          <Textarea
            placeholder="Additional Details"
            value={formData.additionalDetails}
            onChange={(e) => setFormData((prev) => ({ ...prev, additionalDetails: e.target.value }))}
            className="py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500 min-h-[80px]"
          />

          <Button
            type="submit"
            disabled={isLoading || !formData.type || !formData.title || !formData.description}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 text-lg font-medium rounded-xl"
          >
            {isLoading ? "Submitting..." : "Submit"}
          </Button>
        </form>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2">
        <div className="flex items-center justify-around">
          <Link href="/dashboard" className="flex flex-col items-center space-y-1 py-2">
            <Home className="w-6 h-6 text-gray-400" />
            <span className="text-xs text-gray-400">Home</span>
          </Link>
          <Link href="/search" className="flex flex-col items-center space-y-1 py-2">
            <Search className="w-6 h-6 text-gray-400" />
            <span className="text-xs text-gray-400">Search</span>
          </Link>
          <Link href="/analytics" className="flex flex-col items-center space-y-1 py-2">
            <BarChart3 className="w-6 h-6 text-gray-400" />
            <span className="text-xs text-gray-400">Analytics</span>
          </Link>
          <Link href="/achievements" className="flex flex-col items-center space-y-1 py-2">
            <Edit className="w-6 h-6 text-blue-600" />
            <span className="text-xs text-blue-600 font-medium">Home</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center space-y-1 py-2">
            <UserIcon className="w-6 h-6 text-gray-400" />
            <span className="text-xs text-gray-400">Account</span>
          </Link>
        </div>
      </div>

      {/* Bottom padding to account for fixed navigation */}
      <div className="h-20"></div>
    </div>
  )
}
