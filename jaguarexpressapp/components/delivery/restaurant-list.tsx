"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { fetchBusinesses, type Business } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"
import { Clock, MapPin, Star, Truck } from "lucide-react"

interface RestaurantListProps {
  onBusinessSelect: (businessId: string) => void
}

export function RestaurantList({ onBusinessSelect }: RestaurantListProps) {
  const [businesses, setBusinesses] = useState<Business[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedZone, setSelectedZone] = useState("")

  const itemCount = useCartStore((state) => state.getItemCount())

  useEffect(() => {
    loadBusinesses()
  }, [searchQuery, selectedZone])

  const loadBusinesses = async () => {
    try {
      setLoading(true)
      const data = await fetchBusinesses({
        search: searchQuery || undefined,
        zone: selectedZone || undefined,
      })
      setBusinesses(data.businesses)
    } catch (err) {
      setError("Failed to load restaurants")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const zones = [...new Set(businesses.map((b) => b.zone))].filter(Boolean)

  return (
    <div className="p-4 lg:px-8 xl:px-12">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-semibold mb-2">Restaurants</h2>
        <p className="text-muted-foreground">Order from your favorite restaurants</p>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <input
            type="text"
            placeholder="Buscar restaurantes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-5 py-4 bg-white/80 backdrop-blur-sm border border-orange-200 rounded-2xl text-foreground placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent shadow-lg transition-all duration-300"
          />
          <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-orange-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Zone Filter */}
      {zones.length > 0 && (
        <div className="mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <Button
              variant={selectedZone === "" ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedZone("")}
              className="whitespace-nowrap"
            >
              Todas las Zonas
            </Button>
            {zones.map((zone) => (
              <Button
                key={zone}
                variant={selectedZone === zone ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedZone(zone)}
                className="whitespace-nowrap"
              >
                {zone}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Cart Indicator */}
      {itemCount > 0 && (
        <div className="mb-6">
          <Card className="p-4 gradient-primary text-white border-0 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="font-medium">
                  {itemCount} artículo{itemCount > 1 ? "s" : ""} en carrito
                </span>
              </div>
              <Button size="sm" className="bg-white text-orange-500 hover:bg-orange-50 font-semibold">
                Ver Carrito
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Card className="p-6 text-center">
          <p className="text-destructive mb-4">{error}</p>
          <Button onClick={loadBusinesses} variant="outline">
            Intentar de Nuevo
          </Button>
        </Card>
      )}

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="p-0 border-0 shadow-lg rounded-3xl overflow-hidden">
              {/* Image skeleton */}
              <div className="h-48 bg-gradient-to-br from-orange-200 to-orange-300 shimmer" />
              {/* Content skeleton */}
              <div className="p-6 space-y-4">
                <div className="space-y-3">
                  <div className="h-5 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg shimmer" />
                  <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg shimmer w-3/4" />
                  <div className="flex gap-2">
                    <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded shimmer w-16" />
                    <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded shimmer w-20" />
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded shimmer w-20" />
                  <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded shimmer w-16" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Restaurant Cards */}
      {!loading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {businesses.length === 0 ? (
            <div className="col-span-full">
              <Card className="p-6 text-center">
                <p className="text-muted-foreground">No se encontraron restaurantes</p>
              </Card>
            </div>
          ) : (
            businesses.map((business) => (
              <Card
                key={business.id}
                className="group p-0 cursor-pointer border-0 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-1 bg-white rounded-3xl overflow-hidden card-hover h-fit"
                onClick={() => onBusinessSelect(business.id)}
              >
                <div className="relative">
                  {/* Restaurant Image/Logo */}
                  <div className="relative h-48 bg-gradient-to-br from-orange-100 to-orange-200 overflow-hidden">
                    {business.logo ? (
                      <img
                        src={business.logo || "/placeholder.svg"}
                        alt={business.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-20 h-20 bg-white/80 rounded-full flex items-center justify-center shadow-lg">
                          <span className="text-4xl">🍽️</span>
                        </div>
                      </div>
                    )}
                    
                    {/* Status Badge */}
                    <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-sm ${
                      business.isOpen 
                        ? "bg-green-500/90 text-white" 
                        : "bg-red-500/90 text-white"
                    }`}>
                      <div className="flex items-center gap-1">
                        <div className={`w-2 h-2 rounded-full ${
                          business.isOpen ? "bg-white" : "bg-white"
                        }`} />
                        {business.isOpen ? "Abierto" : "Cerrado"}
                      </div>
                    </div>
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                  
                  {/* Content */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="font-bold text-xl text-gray-900 mb-2 group-hover:text-orange-600 transition-colors duration-300">
                          {business.name}
                        </h3>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <div className="flex items-center gap-1">
                            <MapPin className="w-4 h-4 text-orange-500" />
                            <span>{business.zone}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-yellow-500" />
                            <span>4.5</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="w-4 h-4 text-blue-500" />
                            <span>25-35 min</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Footer Info */}
                    <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                      <div className="text-sm text-gray-600">
                        <span className="font-medium">Pedido mín.:</span> S/{business.minimumOrder}
                      </div>
                      <div className="flex items-center gap-1 text-sm font-semibold text-orange-600">
                        <Truck className="w-4 h-4" />
                        <span>S/{business.deliveryFee}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  )
}
