"use client"

import { useState, useEffect } from "react"
import { DeliveryTab } from "@/components/delivery-tab"
import { TransportTab } from "@/components/transport-tab"
import { CustomShoppingTab } from "@/components/custom-shopping-tab"
import { OrderTrackingTab } from "@/components/order-tracking-tab"
import { BottomNavigation } from "@/components/bottom-navigation"
import { PWAInstallPrompt } from "@/components/pwa-install-prompt"
import { PWAStatus } from "@/components/pwa-status"


export default function HomePage() {
  const [activeTab, setActiveTab] = useState("delivery")
  const [isTabChanging, setIsTabChanging] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleTabChange = (newTab: string) => {
    if (newTab === activeTab) return
    
    setIsTabChanging(true)
    setTimeout(() => {
      setActiveTab(newTab)
      setIsTabChanging(false)
    }, 150)
  }

  const renderActiveTab = () => {
    const tabContent = (() => {
      switch (activeTab) {
        case "delivery":
          return <DeliveryTab />
        case "transport":
          return <TransportTab />
        case "shopping":
          return <CustomShoppingTab />
        case "orders":
          return <OrderTrackingTab />
        default:
          return <DeliveryTab />
      }
    })()

    return (
      <div className={`transition-all duration-300 ${
        isTabChanging 
          ? "opacity-0 transform translate-y-4" 
          : "opacity-100 transform translate-y-0"
      }`}>
        {tabContent}
      </div>
    )
  }

  if (!mounted) {
    return (
      <div className="flex flex-col h-screen bg-background">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Cargando Jaguar Express...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-background fade-in">
      {/* Modern Jaguar Express Header */}
      <header className="safe-area-top gradient-primary text-white shadow-2xl relative overflow-hidden slide-down">
        {/* Background decoration */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none" />
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12" />
        
        {/* Contenedor centrado para desktop */}
        <div className="w-full max-w-7xl mx-auto px-6 py-4">
          <div className="relative flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/30">
                <span className="text-2xl">🚀</span>
              </div>
              <div>
                <h1 className="font-bold text-xl tracking-tight drop-shadow-sm">Jaguar Express</h1>
                <p className="text-white/90 text-sm font-medium">Delivery rápido y confiable</p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-1 text-white/95 text-sm font-medium mb-1">
                <span className="text-base">📍</span>
                <span>Lima, Perú</span>
              </div>
              <div className="flex items-center gap-1 text-white/80 text-xs">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span>Entrega en 30 min</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* PWA Status and Install Prompt */}
      <div className="w-full max-w-7xl mx-auto">
        <PWAStatus />
        <PWAInstallPrompt />
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-20 relative">
        <div className="w-full max-w-7xl mx-auto min-h-full">
          {renderActiveTab()}
        </div>
      </main>

      {/* Bottom Navigation */}
      <div className="slide-up">
        <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />
      </div>
    </div>
  )
}
