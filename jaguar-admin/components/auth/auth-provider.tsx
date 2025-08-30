"use client"

import type React from "react"

import { useEffect } from "react"
import { useAuthStore } from "@/lib/stores/auth-store"

interface AuthProviderProps {
  children: React.ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { token, logout } = useAuthStore()

  useEffect(() => {
    // Validate token on app start
    if (token) {
      // Here you would typically validate the token with your API
      // For now, we'll just check if it exists
      try {
        const payload = JSON.parse(atob(token.split(".")[1]))
        const isExpired = payload.exp * 1000 < Date.now()
        if (isExpired) {
          logout()
        }
      } catch (error) {
        logout()
      }
    }
  }, [token, logout])

  return <>{children}</>
}
