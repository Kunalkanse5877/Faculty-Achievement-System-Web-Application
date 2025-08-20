"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft, User, Mail, Eye, EyeOff, Plus, Building, MapPin, Briefcase, Save, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import BottomNavigation from "@/components/bottom-navigation"
import { apiClient } from "@/lib/api"
import type { User as UserType } from "@/lib/types"

export default function ProfilePage() {
  const [showPassword, setShowPassword] = useState(false)
  const [user, setUser] = useState<UserType | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    institution: "",
    department: "",
    designation: "",
    location: "",
    password: "",
  })
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const router = useRouter()

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        if (!apiClient.isAuthenticated()) {
          router.push("/login")
          return
        }

        const response = await apiClient.getProfile()
        if (response.success && response.data) {
          const userData = response.data
          setUser(userData)
          setFormData({
            name: userData.name || "",
            email: userData.email || "",
            username: userData.username || "",
            institution: userData.institution || "",
            department: userData.department || "",
            designation: userData.designation || "",
            location: userData.location || "",
            password: "",
          })
        } else {
          setError("Failed to load profile")
        }
      } catch (err: any) {
        console.error("Failed to fetch profile:", err)
        setError(err.message || "Failed to load profile")
        if (err.message?.includes("unauthorized")) {
          router.push("/login")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchUserProfile()
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setError("")
    setSuccess("")

    try {
      const updateData: Partial<UserType> = {
        name: formData.name,
        username: formData.username,
        institution: formData.institution,
        department: formData.department,
        designation: formData.designation,
        location: formData.location,
      }

      // Only include password if it's provided
      if (formData.password.trim()) {
        if (formData.password.length < 6) {
          setError("Password must be at least 6 characters long")
          setIsSaving(false)
          return
        }
        // Note: Password update would need a separate API endpoint in a real app
      }

      const response = await apiClient.updateProfile(updateData)

      if (response.success) {
        setSuccess("Profile updated successfully!")
        setUser(response.data)
        setFormData((prev) => ({ ...prev, password: "" })) // Clear password field

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(""), 3000)
      } else {
        setError(response.error || "Failed to update profile")
      }
    } catch (err: any) {
      console.error("Profile update error:", err)
      setError(err.message || "An error occurred while updating profile")
    } finally {
      setIsSaving(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handleLogout = () => {
    apiClient.logout()
    router.push("/")
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white px-4 py-4 flex items-center justify-between border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold text-blue-600">Profile</h1>
        </div>
        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-600">
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>

      <div className="px-4 py-6 space-y-6 pb-24">
        <Card className="bg-white rounded-2xl p-6 shadow-sm">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 transition-colors">
                <Plus className="w-4 h-4 text-white" />
              </div>
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-gray-900">{user?.name || "Faculty Member"}</h2>
              <p className="text-gray-600">{user?.designation || "Professor"}</p>
              <p className="text-gray-500 text-sm">{user?.institution || "Institution"}</p>
            </div>
          </div>
        </Card>

        {success && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-green-600 text-sm">{success}</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <Card className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                required
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="pl-10 py-3 bg-gray-100 border-gray-200 rounded-xl text-gray-500 placeholder-gray-400"
                disabled // Email typically shouldn't be editable
              />
            </div>

            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Username"
                value={formData.username}
                onChange={(e) => handleInputChange("username", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Designation (e.g., Professor, Associate Professor)"
                value={formData.designation}
                onChange={(e) => handleInputChange("designation", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Institution"
                value={formData.institution}
                onChange={(e) => handleInputChange("institution", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Department"
                value={formData.department}
                onChange={(e) => handleInputChange("department", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type="text"
                placeholder="Location"
                value={formData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="pl-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
            </div>

            <div className="relative">
              <Eye className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="New Password (leave blank to keep current)"
                value={formData.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                className="pl-10 pr-10 py-3 bg-blue-50 border-blue-200 rounded-xl text-gray-700 placeholder-gray-500"
                disabled={isSaving}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
                disabled={isSaving}
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5 text-gray-400" />
                ) : (
                  <Eye className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>

            <Button
              type="submit"
              disabled={isSaving}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-medium rounded-xl disabled:opacity-50"
            >
              <Save className="w-4 h-4 mr-2" />
              {isSaving ? "Updating..." : "Update Profile"}
            </Button>
          </form>
        </Card>

        <Card className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Account Actions</h3>
          <div className="space-y-3">
            <Button
              variant="outline"
              className="w-full justify-start text-gray-700 hover:bg-gray-50 bg-transparent"
              onClick={() => router.push("/forgot-password")}
            >
              Reset Password
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start text-red-600 hover:bg-red-50 border-red-200 bg-transparent"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </Card>
      </div>

      <BottomNavigation />
    </div>
  )
}
