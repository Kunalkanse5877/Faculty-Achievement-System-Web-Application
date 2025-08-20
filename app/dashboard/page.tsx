"use client"

import { useState, useEffect } from "react"
import { User, ArrowRight } from "lucide-react"
import { Card } from "@/components/ui/card"
import Link from "next/link"
import { useRouter } from "next/navigation"
import BottomNavigation from "@/components/bottom-navigation"
import { apiClient } from "@/lib/api"
import type { User as UserType, AchievementStats } from "@/lib/types"

export default function DashboardPage() {
  const [user, setUser] = useState<UserType | null>(null)
  const [stats, setStats] = useState<AchievementStats | null>(null)
  const [recentActivities, setRecentActivities] = useState<{ type: string; title: string; date: string }[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!apiClient.isAuthenticated()) {
          router.push("/login")
          return
        }

        const [profileResponse, analyticsResponse] = await Promise.all([
          apiClient.getProfile(),
          apiClient.getAnalytics(),
        ])

        if (profileResponse.success && profileResponse.data) {
          setUser(profileResponse.data)
        }

        if (analyticsResponse.success && analyticsResponse.data) {
          setStats(analyticsResponse.data.stats)
          setRecentActivities(analyticsResponse.data.recentActivities)
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error)
        if (error.message?.includes("unauthorized") || error.message?.includes("Authentication required")) {
          router.push("/login")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()

    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [router])

  const statsCards = [
    {
      title: "Total Publications",
      count: stats?.totalPublications || 0,
      icon: "📄",
      href: "/achievements?type=publication",
    },
    { title: "Patent Filed", count: stats?.totalPatents || 0, icon: "📋", href: "/achievements?type=patent" },
    { title: "Awards", count: stats?.totalAwards || 0, icon: "🏆", href: "/achievements?type=award" },
    {
      title: "Conference Papers",
      count: stats?.totalConferencePapers || 0,
      icon: "📑",
      href: "/achievements?type=conference",
    },
    {
      title: "Research Project",
      count: stats?.totalResearchProjects || 0,
      icon: "🔬",
      href: "/achievements?type=research_project",
    },
    {
      title: "Certificates",
      count: stats?.totalCertificates || 0,
      icon: "📜",
      href: "/achievements?type=certificate",
    },
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <h1 className="text-2xl font-bold text-blue-600">Dashboard</h1>
        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
          <User className="w-5 h-5 text-white" />
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 pb-24">
        {/* Date and Greeting */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-sm text-gray-600 mb-2">{new Date().toLocaleDateString("en-GB")}</p>
          <div className="flex items-start space-x-3">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-blue-600 mb-1">
                Hello {user?.designation || "Professor"}
                <br />
                {user?.name || "Faculty Member"}
              </h2>
              <p className="text-sm text-gray-600">
                {user?.institution || "Institution"}
                {user?.location && (
                  <>
                    <br />
                    {user.location}
                  </>
                )}
              </p>
            </div>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-4">
          {statsCards.map((stat, index) => (
            <Link key={index} href={stat.href}>
              <Card className="bg-white p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                    <div className="flex items-center space-x-2">
                      <span className="text-2xl">{stat.icon}</span>
                      <span className="text-2xl font-bold text-blue-600">{stat.count}</span>
                    </div>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activities</h3>
          <div className="space-y-3">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <span className="text-gray-700 text-sm">{activity.title}</span>
                  <span className="text-gray-500 text-sm">{new Date(activity.date).toLocaleDateString("en-GB")}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activities</p>
            )}
          </div>
        </div>
      </div>

      <BottomNavigation />
    </div>
  )
}
