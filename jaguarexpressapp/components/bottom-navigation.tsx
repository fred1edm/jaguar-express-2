"use client"

import { Button } from "@/components/ui/button"
import { Truck, ShoppingCart, ClipboardList, UtensilsCrossed } from "lucide-react"

interface BottomNavigationProps {
  activeTab: string
  onTabChange: (tab: string) => void
}

export function BottomNavigation({ activeTab, onTabChange }: BottomNavigationProps) {
  const tabs = [
    {
      id: "delivery",
      label: "Delivery",
      icon: UtensilsCrossed,
      badge: null,
    },
    {
      id: "transport",
      label: "Transporte",
      icon: Truck,
      badge: null,
    },
    {
      id: "shopping",
      label: "Compras",
      icon: ShoppingCart,
      badge: 2,
    },
    {
      id: "orders",
      label: "Pedidos",
      icon: ClipboardList,
      badge: null,
    },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass-effect border-t border-white/20 safe-area-bottom z-50">
      <div className="flex">
        {tabs.map((tab) => {
          const IconComponent = tab.icon
          const isActive = activeTab === tab.id
          
          return (
            <Button
              key={tab.id}
              className={`flex-1 flex flex-col items-center gap-2 py-4 px-2 rounded-none h-auto border-0 touch-target ${
                isActive
                  ? "gradient-primary text-white shadow-lg"
                  : "text-gray-600 hover:text-orange-500 hover:bg-orange-50/50 dark:text-gray-400 dark:hover:text-orange-400"
              } transition-all duration-300`}
              onClick={() => onTabChange(tab.id)}
            >
              <div className={`relative ${
                isActive ? "transform scale-110" : ""
              } transition-transform duration-200`}>
                <IconComponent 
                  size={24} 
                  className={isActive ? "drop-shadow-sm" : ""}
                />
                {tab.badge && (
                  <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center border-2 border-white">
                    <span className="text-white text-xs font-bold">{tab.badge}</span>
                  </div>
                )}
              </div>
              <span className={`text-xs font-medium ${
                isActive ? "font-semibold" : ""
              }`}>{tab.label}</span>
            </Button>
          )
        })}
      </div>
    </nav>
  )
}
