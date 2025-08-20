import Link from "next/link"
import { GraduationCap } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm space-y-8 text-center">
        {/* Logo */}
        <div className="flex justify-center">
          <div className="relative">
            <GraduationCap className="w-24 h-24 text-blue-600" />
          </div>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">
            Faculty
            <br />
            Achievement
          </h1>
          <p className="text-lg text-blue-600 font-medium">Empowering Faculty Excellence</p>
        </div>

        {/* Description */}
        <p className="text-gray-600 text-base leading-relaxed">
          Start by logging in or creating a new profile to track your awards, research, and accomplishments.
        </p>

        {/* Action Buttons */}
        <div className="space-y-4 pt-8">
          <Link href="/register">
            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg font-medium rounded-xl">
              Register
            </Button>
          </Link>
          <Link href="/login">
            <Button
              variant="outline"
              className="w-full border-gray-300 text-gray-700 py-3 text-lg font-medium rounded-xl bg-transparent"
            >
              Login
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
