"use client"

import { useAuth } from "@/lib/auth-context"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

export default function DashboardPage() {
  const { token, logout } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!token) {
      router.push("/sign-in")
    }
  }, [token, router])

  const handleLogout = () => {
    logout()
    router.push("/sign-in")
  }

  if (!token) {
    router.push("/sign-in")
  }

  return <div>Dashboard</div>
}
