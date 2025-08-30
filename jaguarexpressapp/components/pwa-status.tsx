"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"

export function PWAStatus() {
  const [isOnline, setIsOnline] = useState(true)
  const [isInstalled, setIsInstalled] = useState(false)
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null)

  useEffect(() => {
    // Check online status
    setIsOnline(navigator.onLine)

    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)

    // Check if installed as PWA
    if (window.matchMedia("(display-mode: standalone)").matches) {
      setIsInstalled(true)
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/api/sw")
        .then((registration) => {
          console.log("SW registered:", registration)
          setSwRegistration(registration)

          // Check for updates
          registration.addEventListener("updatefound", () => {
            console.log("SW update found")
          })
        })
        .catch((error) => {
          console.error("SW registration failed:", error)
        })
    }

    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [])

  // Only show status when offline or during development
  if (isOnline && process.env.NODE_ENV === "production") {
    return null
  }

  return (
    <Card className="mx-4 mb-4 p-3 bg-muted/50">
      <div className="flex items-center gap-2 text-sm">
        <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-green-500" : "bg-red-500"}`} />
        <span className="font-medium">{isOnline ? "Online" : "Offline"}</span>
        {isInstalled && (
          <>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">Installed as App</span>
          </>
        )}
        {swRegistration && (
          <>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">SW Active</span>
          </>
        )}
      </div>
    </Card>
  )
}
