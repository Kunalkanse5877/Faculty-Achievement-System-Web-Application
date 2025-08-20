"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ArrowLeft, User, Upload, Home, Search, BarChart3, Edit, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface EditAchievementPageProps {
  params: {
    id: string
  }
}

export default function EditAchievementPage({ params }: EditAchievementPageProps) {
  const [formData, setFormData] = useState({
    type: "",
    title: "",
    description: "",
    additionalDetails: "",
    file: null as File | null,
  })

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

  // Mock data loading based on ID
  useEffect(() => {
    const mockAchievements: Record<string, any> = {
      "1": {
        type: "Journal Publication",
        title: "AI-based Crop Monitoring",
        description: "Research paper on artificial intelligence applications in agriculture monitoring systems.",
        additionalDetails: "Published in IEEE Journal of Agricultural Technology, Impact Factor: 3.2",
      },
      "2": {
        type: "Workshop",
        title: "Python for data science",
        description: "One day workshop conducted on Python programming for data science applications.",
        additionalDetails: "Attended by 50+ participants from various departments",
      },
    }

    const achievement = mockAchievements[params.id]
    if (achievement) {
      setFormData(achievement)
    }
  }, [params.id])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle form submission logic here
    console.log("Updated achievement data:", formData)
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
          <h1 className="text-2xl font-bold text-blue-600">Edit Achievement</h1>
          <p className="text-gray-600">Update your achievement details.</p>
        </div>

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

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-medium rounded-xl"
          >
            Update Achievement
          </Button>

          {/* Delete Button */}
          <Button type="button" variant="destructive" className="w-full py-3 text-lg font-medium rounded-xl">
            Delete Achievement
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
