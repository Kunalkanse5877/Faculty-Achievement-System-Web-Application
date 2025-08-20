"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Search, BarChart3, Edit, UserIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export default function BottomNavigation() {
  const pathname = usePathname()

  const navItems = [
    { href: "/dashboard", icon: Home, label: "Home" },
    { href: "/search", icon: Search, label: "Search" },
    { href: "/analytics", icon: BarChart3, label: "Analytics" },
    { href: "/achievements", icon: Edit, label: "Edit" },
    { href: "/profile", icon: UserIcon, label: "Account" },
  ]

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 safe-area-pb z-50">
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center space-y-1 py-2 px-2 rounded-lg transition-colors",
                isActive ? "bg-blue-50" : "hover:bg-gray-50",
              )}
            >
              <Icon className={cn("w-5 h-5 sm:w-6 sm:h-6", isActive ? "text-blue-600" : "text-gray-400")} />
              <span className={cn("text-xs", isActive ? "text-blue-600 font-medium" : "text-gray-400")}>
                {item.label}
              </span>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
