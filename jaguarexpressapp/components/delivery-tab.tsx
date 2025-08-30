"use client"

import { useState, useEffect } from "react"
import { RestaurantList } from "./delivery/restaurant-list"
import { RestaurantDetail } from "./delivery/restaurant-detail"
import { Cart } from "./delivery/cart"
import { Checkout } from "./delivery/checkout"
import { OrderConfirmation } from "./delivery/order-confirmation"

export type DeliveryView = "list" | "detail" | "cart" | "checkout" | "confirmation"

export function DeliveryTab() {
  const [currentView, setCurrentView] = useState<DeliveryView>("list")
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const handleViewTransition = (newView: DeliveryView, callback?: () => void) => {
    setIsTransitioning(true)
    setTimeout(() => {
      if (callback) callback()
      setCurrentView(newView)
      setTimeout(() => setIsTransitioning(false), 50)
    }, 150)
  }

  const handleBusinessSelect = (businessId: string) => {
    handleViewTransition("detail", () => setSelectedBusinessId(businessId))
  }

  const handleBackToList = () => {
    handleViewTransition("list", () => setSelectedBusinessId(null))
  }

  const handleViewCart = () => {
    handleViewTransition("cart")
  }

  const handleBackToDetail = () => {
    handleViewTransition("detail")
  }

  const handleCheckout = () => {
    handleViewTransition("checkout")
  }

  const handleBackToCart = () => {
    handleViewTransition("cart")
  }

  const handleOrderComplete = (orderIdResult: string) => {
    handleViewTransition("confirmation", () => setOrderId(orderIdResult))
  }

  const handleStartOver = () => {
    handleViewTransition("list", () => {
      setSelectedBusinessId(null)
      setOrderId(null)
    })
  }

  const renderCurrentView = () => {
    switch (currentView) {
      case "detail":
        return <RestaurantDetail businessId={selectedBusinessId!} onBack={handleBackToList} onViewCart={handleViewCart} />
      case "cart":
        return <Cart onBack={handleBackToDetail} onCheckout={handleCheckout} />
      case "checkout":
        return <Checkout onBack={handleBackToCart} onOrderComplete={handleOrderComplete} />
      case "confirmation":
        return <OrderConfirmation orderId={orderId!} onStartOver={handleStartOver} />
      default:
        return <RestaurantList onBusinessSelect={handleBusinessSelect} />
    }
  }

  if (!mounted) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-orange-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-500 text-sm">Cargando...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative min-h-full">
      <div className={`transition-all duration-300 ease-in-out ${
        isTransitioning 
          ? "opacity-0 transform translate-x-4 scale-95" 
          : "opacity-100 transform translate-x-0 scale-100"
      }`}>
        {renderCurrentView()}
      </div>
    </div>
  )
}
