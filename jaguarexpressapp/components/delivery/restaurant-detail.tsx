"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { fetchBusinessDetail, fetchMenu, type Business, type MenuCategory, type MenuItem } from "@/lib/api"
import { useCartStore } from "@/lib/cart-store"

interface RestaurantDetailProps {
  businessId: string
  onBack: () => void
  onViewCart: () => void
}

export function RestaurantDetail({ businessId, onBack, onViewCart }: RestaurantDetailProps) {
  const [business, setBusiness] = useState<Business | null>(null)
  const [menu, setMenu] = useState<MenuCategory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>("")

  const { addItem, items, getItemCount, getTotal } = useCartStore()
  const itemCount = getItemCount()

  useEffect(() => {
    loadData()
  }, [businessId])

  const loadData = async () => {
    try {
      setLoading(true)
      const [businessData, menuData] = await Promise.all([fetchBusinessDetail(businessId), fetchMenu(businessId)])
      setBusiness(businessData)
      setMenu(menuData)
      if (menuData.length > 0 && !selectedCategory) {
        setSelectedCategory(menuData[0].name)
      }
    } catch (err) {
      setError("Error al cargar detalles del restaurante")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (item: MenuItem) => {
    if (!business) return

    addItem(
      {
        id: item.id,
        name: item.name,
        price: item.price,
      },
      businessId,
      business.deliveryFee,
    )
  }

  const getItemQuantity = (itemId: string) => {
    const cartItem = items.find((item) => item.id === itemId)
    return cartItem?.quantity || 0
  }

  if (loading) {
    return (
      <div className="p-4">
        <div className="mb-4">
          <Button variant="ghost" onClick={onBack} className="mb-4">
            ← Volver
          </Button>
        </div>
        <div className="space-y-4">
          <div className="h-32 bg-muted rounded-lg animate-pulse" />
          <div className="h-6 bg-muted rounded animate-pulse w-1/2" />
          <div className="h-4 bg-muted rounded animate-pulse w-3/4" />
        </div>
      </div>
    )
  }

  if (error || !business) {
    return (
      <div className="p-4">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          ← Volver
        </Button>
        <Card className="p-6 text-center">
          <p className="text-destructive mb-4">{error || "Restaurante no encontrado"}</p>
          <Button onClick={loadData} variant="outline">
            Intentar de Nuevo
          </Button>
        </Card>
      </div>
    )
  }

  const selectedCategoryData = menu.find((cat) => cat.name === selectedCategory)

  return (
    <div className="pb-20">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <Button variant="ghost" onClick={onBack} className="mb-4">
          ← Volver
        </Button>

        {/* Restaurant Info */}
        <div className="flex items-start gap-4 mb-4">
          <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center">
            {business.logo ? (
              <img
                src={business.logo || "/placeholder.svg"}
                alt={business.name}
                className="w-full h-full object-cover rounded-lg"
              />
            ) : (
              <span className="text-3xl">🍽️</span>
            )}
          </div>
          <div className="flex-1">
            <h1 className="font-serif text-2xl font-semibold mb-2">{business.name}</h1>
            <div className="space-y-1 text-sm text-muted-foreground">
              <p>{business.address}</p>
              <p>Teléfono: {business.phone}</p>
              <p>
                Pedido mín.: S/{business.minimumOrder} • Delivery: S/{business.deliveryFee}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${business.isOpen ? "bg-green-500" : "bg-red-500"}`} />
            <span className="text-sm font-medium">{business.isOpen ? "Abierto" : "Cerrado"}</span>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      {menu.length > 0 && (
        <div className="px-4 py-3 border-b border-border">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {menu.map((category) => (
              <Button
                key={category.name}
                variant={selectedCategory === category.name ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category.name)}
                className="whitespace-nowrap"
              >
                {category.name}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Menu Items */}
      <div className="p-4">
        {selectedCategoryData ? (
          <div className="space-y-4">
            {selectedCategoryData.items.map((item) => {
              const quantity = getItemQuantity(item.id)
              return (
                <Card key={item.id} className="p-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                      {item.image ? (
                        <img
                          src={item.image || "/placeholder.svg"}
                          alt={item.name}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="text-2xl">🍽️</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold mb-1">{item.name}</h3>
                      {item.description && <p className="text-sm text-muted-foreground mb-2">{item.description}</p>}
                      <p className="font-semibold text-primary">S/{item.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {quantity > 0 && (
                        <span className="bg-primary text-primary-foreground px-2 py-1 rounded-full text-sm font-medium">
                          {quantity}
                        </span>
                      )}
                      <Button onClick={() => handleAddToCart(item)} disabled={!item.available} size="sm">
                        {item.available ? "Agregar" : "No disponible"}
                      </Button>
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        ) : (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">No hay elementos de menú disponibles</p>
          </Card>
        )}
      </div>

      {/* Floating Cart Button */}
      {itemCount > 0 && (
        <div className="fixed bottom-20 left-4 right-4 z-10">
          <Button onClick={onViewCart} className="w-full py-4 text-lg font-semibold shadow-lg" size="lg">
            Ver Carrito ({itemCount}) • S/{getTotal().toFixed(2)}
          </Button>
        </div>
      )}
    </div>
  )
}
