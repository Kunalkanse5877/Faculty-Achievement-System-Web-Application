import type { ApiResponse, User, Achievement, AchievementStats } from "@/lib/types"

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? window.location.origin : "")

class ApiClient {
  private token: string | null = null

  constructor() {
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("token")
      console.log("[v0] ApiClient initialized with token:", !!this.token)
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${API_BASE_URL}/api${endpoint}`
    console.log("[v0] Making API request to:", url)

    const headers: HeadersInit = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`
      console.log("[v0] Request includes auth token")
    } else {
      console.log("[v0] Request without auth token")
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      })

      console.log("[v0] Response status:", response.status)
      const data = await response.json()
      console.log("[v0] Response data:", data)

      if (!response.ok) {
        throw new Error(data.error || "An error occurred")
      }

      return data
    } catch (error) {
      console.error("[v0] API request failed:", error)
      throw error
    }
  }

  // Auth methods
  async login(email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    console.log("[v0] Attempting login for:", email)
    const response = await this.request<{ user: User; token: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    })

    if (response.success && response.data?.token) {
      this.token = response.data.token
      if (typeof window !== "undefined") {
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.user))
        console.log("[v0] Login successful, token stored")
      }
    }

    return response
  }

  async register(name: string, email: string, password: string): Promise<ApiResponse<{ user: User; token: string }>> {
    const response = await this.request<{ user: User; token: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    })

    if (response.success && response.data?.token) {
      this.token = response.data.token
      if (typeof window !== "undefined") {
        localStorage.setItem("token", response.data.token)
        localStorage.setItem("user", JSON.stringify(response.data.user))
      }
    }

    return response
  }

  async forgotPassword(email: string): Promise<ApiResponse> {
    return this.request("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    })
  }

  // User methods
  async getProfile(): Promise<ApiResponse<User>> {
    return this.request<User>("/user/profile")
  }

  async updateProfile(updates: Partial<User>): Promise<ApiResponse<User>> {
    return this.request<User>("/user/profile", {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  // Achievement methods
  async getAchievements(params?: {
    page?: number
    limit?: number
    type?: string
    search?: string
  }): Promise<
    ApiResponse<{
      achievements: Achievement[]
      pagination: { page: number; limit: number; total: number; pages: number }
    }>
  > {
    const searchParams = new URLSearchParams()
    if (params?.page) searchParams.append("page", params.page.toString())
    if (params?.limit) searchParams.append("limit", params.limit.toString())
    if (params?.type) searchParams.append("type", params.type)
    if (params?.search) searchParams.append("search", params.search)

    const query = searchParams.toString()
    return this.request<{
      achievements: Achievement[]
      pagination: { page: number; limit: number; total: number; pages: number }
    }>(`/achievements${query ? `?${query}` : ""}`)
  }

  async getAchievement(id: string): Promise<ApiResponse<Achievement>> {
    return this.request<Achievement>(`/achievements/${id}`)
  }

  async createAchievement(achievement: Partial<Achievement>): Promise<ApiResponse<Achievement>> {
    console.log("[v0] Creating achievement:", achievement)
    return this.request<Achievement>("/achievements", {
      method: "POST",
      body: JSON.stringify(achievement),
    })
  }

  async updateAchievement(id: string, updates: Partial<Achievement>): Promise<ApiResponse<Achievement>> {
    return this.request<Achievement>(`/achievements/${id}`, {
      method: "PUT",
      body: JSON.stringify(updates),
    })
  }

  async deleteAchievement(id: string): Promise<ApiResponse> {
    return this.request(`/achievements/${id}`, {
      method: "DELETE",
    })
  }

  // Analytics methods
  async getAnalytics(): Promise<
    ApiResponse<{
      stats: AchievementStats
      recentActivities: { type: string; title: string; date: string }[]
      monthlyData: { month: string; Patent: number; Publications: number; Conference: number }[]
    }>
  > {
    return this.request<{
      stats: AchievementStats
      recentActivities: { type: string; title: string; date: string }[]
      monthlyData: { month: string; Patent: number; Publications: number; Conference: number }[]
    }>("/analytics/stats")
  }

  // Utility methods
  logout(): void {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("token")
      localStorage.removeItem("user")
    }
  }

  isAuthenticated(): boolean {
    return !!this.token
  }

  getCurrentUser(): User | null {
    if (typeof window !== "undefined") {
      const userStr = localStorage.getItem("user")
      return userStr ? JSON.parse(userStr) : null
    }
    return null
  }
}

export const apiClient = new ApiClient()
