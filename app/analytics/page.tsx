"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { User, RefreshCw, TrendingUp, Award, FileText, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import {
  Line,
  LineChart,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts"
import BottomNavigation from "@/components/bottom-navigation"

interface AnalyticsData {
  stats: {
    totalPublications: number
    totalPatents: number
    totalAwards: number
    totalConferencePapers: number
    totalResearchProjects: number
    totalCertificates: number
    totalWorkshops: number
    totalSeminars: number
    totalBookChapters: number
    totalOther: number
  }
  recentActivities: Array<{
    type: string
    title: string
    date: string
  }>
  monthlyData: Array<{
    month: string
    Patent: number
    Publications: number
    Conference: number
  }>
}

export default function AnalyticsPage() {
  const router = useRouter()
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)

  const fetchAnalyticsData = async () => {
    try {
      const token = localStorage.getItem("token")
      if (!token) {
        router.push("/login")
        return
      }

      const response = await fetch("/api/analytics/stats", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const result = await response.json()

      if (result.success) {
        setAnalyticsData(result.data)
        setError("")
      } else {
        setError(result.error || "Failed to fetch analytics data")
        if (response.status === 401) {
          router.push("/login")
        }
      }
    } catch (err) {
      setError("Network error. Please try again.")
      console.error("Analytics fetch error:", err)
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchAnalyticsData()

    // Set up auto-refresh every 30 seconds
    const interval = setInterval(fetchAnalyticsData, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    setIsRefreshing(true)
    fetchAnalyticsData()
  }

  const pieChartData = analyticsData
    ? [
        { name: "Publications", value: analyticsData.stats.totalPublications, color: "#3b82f6" },
        { name: "Patents", value: analyticsData.stats.totalPatents, color: "#ef4444" },
        { name: "Awards", value: analyticsData.stats.totalAwards, color: "#f59e0b" },
        { name: "Conference Papers", value: analyticsData.stats.totalConferencePapers, color: "#10b981" },
        { name: "Research Projects", value: analyticsData.stats.totalResearchProjects, color: "#8b5cf6" },
        {
          name: "Other",
          value:
            analyticsData.stats.totalCertificates +
            analyticsData.stats.totalWorkshops +
            analyticsData.stats.totalSeminars +
            analyticsData.stats.totalBookChapters +
            analyticsData.stats.totalOther,
          color: "#6b7280",
        },
      ].filter((item) => item.value > 0)
    : []

  const totalAchievements = analyticsData
    ? analyticsData.stats.totalPublications +
      analyticsData.stats.totalPatents +
      analyticsData.stats.totalAwards +
      analyticsData.stats.totalConferencePapers +
      analyticsData.stats.totalResearchProjects +
      analyticsData.stats.totalCertificates +
      analyticsData.stats.totalWorkshops +
      analyticsData.stats.totalSeminars +
      analyticsData.stats.totalBookChapters +
      analyticsData.stats.totalOther
    : 0

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <h1 className="text-xl sm:text-2xl font-bold text-blue-600">Analytics</h1>
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={handleRefresh} disabled={isRefreshing} className="p-2">
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </Button>
          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-full flex items-center justify-center">
            <User className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
          </div>
        </div>
      </div>

      <div className="px-4 py-6 space-y-6 pb-24">
        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl">{error}</div>}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Achievements</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalAchievements}</div>
              <p className="text-xs text-muted-foreground">All time</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Publications</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData?.stats.totalPublications || 0}</div>
              <p className="text-xs text-muted-foreground">Journal articles</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Patents</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData?.stats.totalPatents || 0}</div>
              <p className="text-xs text-muted-foreground">Registered</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Awards</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analyticsData?.stats.totalAwards || 0}</div>
              <p className="text-xs text-muted-foreground">Received</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Trends</CardTitle>
            <CardDescription>Achievement trends over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer
              config={{
                Patent: { label: "Patents", color: "#ef4444" },
                Publications: { label: "Publications", color: "#3b82f6" },
                Conference: { label: "Conference Papers", color: "#10b981" },
              }}
              className="h-[300px]"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analyticsData?.monthlyData || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Line type="monotone" dataKey="Publications" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="Patent" stroke="#ef4444" strokeWidth={2} />
                  <Line type="monotone" dataKey="Conference" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        {pieChartData.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Achievement Distribution</CardTitle>
              <CardDescription>Breakdown of your achievements by type</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={{}} className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieChartData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {pieChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Your latest achievements</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {analyticsData?.recentActivities.length ? (
                analyticsData.recentActivities.map((activity, index) => (
                  <div key={index} className="flex items-center space-x-4 p-3 bg-gray-50 rounded-lg">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{activity.title}</p>
                      <p className="text-xs text-gray-500 capitalize">{activity.type.replace("_", " ")}</p>
                    </div>
                    <div className="text-xs text-gray-400">{new Date(activity.date).toLocaleDateString()}</div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-center py-4">No recent activities</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  )
}
