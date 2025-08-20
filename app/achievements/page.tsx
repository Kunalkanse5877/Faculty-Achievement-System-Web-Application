"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft, User, Edit, Home, Search, BarChart3, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api"
import type { Achievement } from "@/lib/types"

export default function AchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const router = useRouter()
  const searchParams = useSearchParams()
  const typeFilter = searchParams.get("type")

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        if (!apiClient.isAuthenticated()) {
          router.push("/login")
          return
        }

        setIsLoading(true)
        const response = await apiClient.getAchievements({
          page: currentPage,
          limit: 10,
          type: typeFilter || undefined,
        })

        if (response.success && response.data) {
          setAchievements(response.data.achievements)
          setTotalPages(response.data.pagination.pages)
        } else {
          setError("Failed to load achievements")
        }
      } catch (err: any) {
        setError(err.message || "An error occurred")
        if (err.message.includes("Unauthorized")) {
          router.push("/login")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchAchievements()
  }, [currentPage, typeFilter, router])

  const handleLoadMore = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1)
    }
  }

  const getAchievementTypeIcon = (type: string) => {
    switch (type) {
      case "publication":
        return "📄"
      case "patent":
        return "📋"
      case "award":
        return "🏆"
      case "conference":
        return "📑"
      case "research_project":
        return "🔬"
      case "certificate":
        return "📜"
      case "workshop":
        return "🛠️"
      case "seminar":
        return "🎤"
      case "book_chapter":
        return "📖"
      default:
        return "📝"
    }
  }

  if (isLoading && achievements.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading achievements...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <Link href="/dashboard">
          <ArrowLeft className="w-6 h-6 text-gray-700" />
        </Link>
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="px-4 py-6 space-y-6">
        {/* Title */}
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold text-blue-600">Your Achievement's</h1>
          <p className="text-gray-600">Add or edit your achievements.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-3">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        {/* Table Header */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <div className="grid grid-cols-12 gap-4 items-center py-2 border-b border-gray-200">
            <div className="col-span-2 text-center">
              <span className="font-semibold text-gray-700">Sr. No.</span>
            </div>
            <div className="col-span-8 text-center">
              <span className="font-semibold text-gray-700">Achievements</span>
            </div>
            <div className="col-span-2 text-center">
              <span className="font-semibold text-gray-700">Edit</span>
            </div>
          </div>

          {/* Achievement List */}
          <div className="space-y-3 mt-4">
            {achievements.length > 0 ? (
              achievements.map((achievement, index) => (
                <div key={achievement._id} className="grid grid-cols-12 gap-4 items-center py-3">
                  <div className="col-span-2">
                    <div className="w-12 h-12 bg-blue-50 border-2 border-blue-200 rounded-xl flex items-center justify-center">
                      <span className="font-semibold text-blue-600">{index + 1}.</span>
                    </div>
                  </div>
                  <div className="col-span-8">
                    <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-3">
                      <div className="flex items-start space-x-2">
                        <span className="text-lg">{getAchievementTypeIcon(achievement.type)}</span>
                        <div>
                          <p className="text-gray-700 text-sm font-medium">{achievement.title}</p>
                          {achievement.description && (
                            <p className="text-gray-600 text-xs mt-1">{achievement.description}</p>
                          )}
                          <p className="text-gray-500 text-xs mt-1">
                            {new Date(achievement.date).toLocaleDateString("en-GB")}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Link href={`/achievements/edit/${achievement._id}`}>
                      <div className="w-12 h-12 bg-blue-50 border-2 border-blue-200 rounded-xl flex items-center justify-center hover:bg-blue-100 transition-colors">
                        <Edit className="w-5 h-5 text-blue-600" />
                      </div>
                    </Link>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No achievements found. Start by adding your first achievement!</p>
              </div>
            )}
          </div>

          {/* Load More Button */}
          {currentPage < totalPages && (
            <div className="text-center mt-6">
              <button
                onClick={handleLoadMore}
                disabled={isLoading}
                className="text-blue-600 font-medium hover:text-blue-700 disabled:opacity-50"
              >
                {isLoading ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </div>

        {/* Add Achievement Button */}
        <div className="text-center">
          <Link href="/achievements/add">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl">
              Add New Achievement
            </Button>
          </Link>
        </div>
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
