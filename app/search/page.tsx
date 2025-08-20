"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { SearchIcon, User, Filter, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import BottomNavigation from "@/components/bottom-navigation"
import { apiClient } from "@/lib/api"
import type { Achievement } from "@/lib/types"

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [achievements, setAchievements] = useState<Achievement[]>([])
  const [filteredResults, setFilteredResults] = useState<Achievement[]>([])
  const [selectedType, setSelectedType] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const router = useRouter()

  const achievementTypes = [
    { value: "all", label: "All Types" },
    { value: "publication", label: "Publications" },
    { value: "patent", label: "Patents" },
    { value: "award", label: "Awards" },
    { value: "conference", label: "Conference Papers" },
    { value: "research_project", label: "Research Projects" },
    { value: "certificate", label: "Certificates" },
    { value: "workshop", label: "Workshops" },
    { value: "seminar", label: "Seminars" },
  ]

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        if (!apiClient.isAuthenticated()) {
          router.push("/login")
          return
        }

        setIsLoading(true)
        const response = await apiClient.getAchievements({ limit: 100 })

        if (response.success && response.data) {
          setAchievements(response.data.achievements)
        } else {
          setError("Failed to load achievements")
        }
      } catch (err: any) {
        console.error("Failed to fetch achievements:", err)
        setError(err.message || "Failed to load achievements")
        if (err.message?.includes("unauthorized")) {
          router.push("/login")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchAchievements()
  }, [router])

  useEffect(() => {
    let results = achievements

    // Filter by type
    if (selectedType !== "all") {
      results = results.filter((achievement) => achievement.type === selectedType)
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      results = results.filter(
        (achievement) =>
          achievement.title.toLowerCase().includes(query) ||
          achievement.description?.toLowerCase().includes(query) ||
          achievement.type.toLowerCase().includes(query) ||
          achievement.tags.some((tag) => tag.toLowerCase().includes(query)),
      )
    }

    setFilteredResults(results)
  }, [achievements, searchQuery, selectedType])

  const clearSearch = () => {
    setSearchQuery("")
    setSelectedType("all")
    setShowFilters(false)
  }

  const getTypeBadgeColor = (type: string) => {
    const colors = {
      publication: "bg-blue-100 text-blue-600",
      patent: "bg-green-100 text-green-600",
      award: "bg-yellow-100 text-yellow-600",
      conference: "bg-purple-100 text-purple-600",
      research_project: "bg-indigo-100 text-indigo-600",
      certificate: "bg-pink-100 text-pink-600",
      workshop: "bg-orange-100 text-orange-600",
      seminar: "bg-teal-100 text-teal-600",
    }
    return colors[type] || "bg-gray-100 text-gray-600"
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <h1 className="text-xl sm:text-2xl font-bold text-blue-600">Search</h1>
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => setShowFilters(!showFilters)} className="p-2">
            <Filter className="w-4 h-4" />
          </Button>
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 pb-24">
        <div className="space-y-4">
          <div className="relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              type="text"
              placeholder="Search achievements, titles, descriptions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-200 rounded-full"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>
            )}
          </div>

          {showFilters && (
            <div className="bg-white rounded-xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">Filters</h3>
                <Button variant="ghost" size="sm" onClick={clearSearch}>
                  Clear All
                </Button>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Achievement Type</label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {achievementTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-4">
          {(searchQuery || selectedType !== "all") && (
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Search Results ({filteredResults.length})</h2>
              {(searchQuery || selectedType !== "all") && (
                <Button variant="outline" size="sm" onClick={clearSearch}>
                  Clear
                </Button>
              )}
            </div>
          )}

          {isLoading && (
            <Card className="bg-white rounded-2xl p-6 shadow-sm text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-500">Loading achievements...</p>
            </Card>
          )}

          {!isLoading && (searchQuery || selectedType !== "all") && filteredResults.length === 0 && (
            <Card className="bg-white rounded-2xl p-6 shadow-sm text-center">
              <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-2">No results found</p>
              <p className="text-gray-400 text-sm">
                {searchQuery
                  ? `for "${searchQuery}"`
                  : `for ${achievementTypes.find((t) => t.value === selectedType)?.label}`}
              </p>
            </Card>
          )}

          {!isLoading &&
            filteredResults.map((achievement) => (
              <Card
                key={achievement._id}
                className="bg-white rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">{achievement.title}</h3>
                    {achievement.description && (
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{achievement.description}</p>
                    )}
                    <div className="flex items-center flex-wrap gap-2 text-sm">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeBadgeColor(achievement.type)}`}
                      >
                        {achievement.type.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase())}
                      </span>
                      <span className="text-gray-500">{new Date(achievement.date).toLocaleDateString("en-GB")}</span>
                      {achievement.status && <span className="text-gray-500 capitalize">• {achievement.status}</span>}
                    </div>
                    {achievement.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {achievement.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                            #{tag}
                          </span>
                        ))}
                        {achievement.tags.length > 3 && (
                          <span className="text-gray-400 text-xs">+{achievement.tags.length - 3} more</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </Card>
            ))}

          {!isLoading && !searchQuery && selectedType === "all" && (
            <Card className="bg-white rounded-2xl p-6 shadow-sm text-center">
              <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900 mb-2">Search Your Achievements</h3>
              <p className="text-gray-500 text-sm mb-4">
                Find publications, patents, awards, and more from your academic portfolio
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {achievementTypes.slice(1, 5).map((type) => (
                  <Button
                    key={type.value}
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedType(type.value)}
                    className="text-xs"
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
