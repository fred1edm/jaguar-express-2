"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  fetchOrdersByPhone,
  getOrderTypeLabel,
  getOrderStatusColor,
  formatOrderDate,
  type Order,
} from "@/lib/order-tracking-api"

export function OrderTrackingTab() {
  const [phone, setPhone] = useState("")
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!phone.trim()) {
        setError("Por favor ingresa un número de teléfono")
        return
      }

    try {
      setLoading(true)
      setError(null)
      setHasSearched(true)

      const fetchedOrders = await fetchOrdersByPhone(phone.trim())
      setOrders(fetchedOrders)

      // Store phone in localStorage for convenience
      localStorage.setItem("lastSearchPhone", phone.trim())
    } catch (err) {
      setError("Error al obtener pedidos. Por favor intenta de nuevo.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOrderSelect = (order: Order) => {
    setSelectedOrder(order)
  }

  const handleBackToList = () => {
    setSelectedOrder(null)
  }

  // Load last searched phone on component mount
  useEffect(() => {
    const lastPhone = localStorage.getItem("lastSearchPhone")
    if (lastPhone) {
      setPhone(lastPhone)
    }
  }, [])

  // Order detail view
  if (selectedOrder) {
    return (
      <div className="p-4">
        <Button variant="ghost" onClick={handleBackToList} className="mb-4">
          ← Volver a Pedidos
        </Button>

        <div className="space-y-4">
          {/* Order Header */}
          <Card className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <h2 className="font-serif text-xl font-semibold mb-1">{getOrderTypeLabel(selectedOrder.type)}</h2>
                <p className="text-sm text-muted-foreground">Pedido #{selectedOrder.id}</p>
                {selectedOrder.referenceNumber && (
                  <p className="text-sm text-muted-foreground">Ref: {selectedOrder.referenceNumber}</p>
                )}
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getOrderStatusColor(selectedOrder.status)}`}
              >
                {selectedOrder.status}
              </span>
            </div>

            <div className="text-sm text-muted-foreground">
              <p>Pedido: {formatOrderDate(selectedOrder.createdAt)}</p>
              {selectedOrder.updatedAt && selectedOrder.updatedAt !== selectedOrder.createdAt && (
                <p>Actualizado: {formatOrderDate(selectedOrder.updatedAt)}</p>
              )}
            </div>
          </Card>

          {/* Customer Information */}
          <Card className="p-4">
            <h3 className="font-semibold mb-3">Información del Cliente</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Nombre:</span>
                <span>{selectedOrder.customerInfo.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Teléfono:</span>
                <span>{selectedOrder.customerInfo.phone}</span>
              </div>
              {selectedOrder.customerInfo.address && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Dirección:</span>
                  <span className="text-right max-w-48">{selectedOrder.customerInfo.address}</span>
                </div>
              )}
            </div>
          </Card>

          {/* Order Details by Type */}
          {selectedOrder.type === "DELIVERY" && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Detalles del Delivery</h3>
              <div className="space-y-3">
                {selectedOrder.businessName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Restaurante:</span>
                    <span>{selectedOrder.businessName}</span>
                  </div>
                )}

                {selectedOrder.items && selectedOrder.items.length > 0 && (
                  <div>
                    <span className="text-muted-foreground block mb-2">Artículos:</span>
                    <div className="space-y-1">
                      {selectedOrder.items.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>
                            {item.quantity}x {item.name}
                          </span>
                          <span>S/{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedOrder.paymentMethod && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Pago:</span>
                    <span>{selectedOrder.paymentMethod}</span>
                  </div>
                )}

                {selectedOrder.total && (
                  <div className="flex justify-between font-semibold pt-2 border-t">
                    <span>Total:</span>
                    <span>S/{selectedOrder.total.toFixed(2)}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {selectedOrder.type === "TRANSPORT" && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Detalles del Transporte</h3>
              <div className="space-y-2 text-sm">
                {selectedOrder.serviceType && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Servicio:</span>
                    <span className="capitalize">{selectedOrder.serviceType}</span>
                  </div>
                )}
                {selectedOrder.vehicleType && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Vehículo:</span>
                    <span className="capitalize">{selectedOrder.vehicleType}</span>
                  </div>
                )}
                {selectedOrder.origin && (
                  <div>
                    <span className="text-muted-foreground block">Desde:</span>
                    <span className="text-sm">{selectedOrder.origin}</span>
                  </div>
                )}
                {selectedOrder.destination && (
                  <div>
                    <span className="text-muted-foreground block">Hasta:</span>
                    <span className="text-sm">{selectedOrder.destination}</span>
                  </div>
                )}
                {selectedOrder.scheduledDate && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Programado:</span>
                    <span>{new Date(selectedOrder.scheduledDate).toLocaleString()}</span>
                  </div>
                )}
              </div>
            </Card>
          )}

          {selectedOrder.type === "CUSTOM_ORDER" && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Detalles de Compras</h3>
              <div className="space-y-2 text-sm">
                {selectedOrder.category && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Categoría:</span>
                    <span className="capitalize">{selectedOrder.category}</span>
                  </div>
                )}
                {selectedOrder.urgency && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Urgencia:</span>
                    <span className="capitalize">{selectedOrder.urgency}</span>
                  </div>
                )}
                {selectedOrder.description && (
                  <div>
                    <span className="text-muted-foreground block mb-1">Descripción:</span>
                    <p className="text-sm">{selectedOrder.description}</p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Notes */}
          {selectedOrder.notes && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Notas</h3>
              <p className="text-sm">{selectedOrder.notes}</p>
            </Card>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="p-4">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-semibold mb-2">Rastrear Pedidos</h2>
        <p className="text-muted-foreground">Ingresa tu número de teléfono para verificar el estado del pedido</p>
      </div>

      {/* Search Form */}
      <Card className="p-4 mb-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">Número de Teléfono</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
              placeholder="Ingresa tu número de teléfono"
              required
            />
          </div>

          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Buscando..." : "Buscar Pedidos"}
          </Button>
        </form>
      </Card>

      {/* Error State */}
      {error && (
        <Card className="p-4 bg-destructive/10 border-destructive/20 mb-6">
          <p className="text-destructive text-sm">{error}</p>
        </Card>
      )}

      {/* Results */}
      {hasSearched && !loading && (
        <div>
          {orders.length === 0 ? (
            <Card className="p-6 text-center">
              <div className="mb-4">
                <span className="text-4xl">📋</span>
              </div>
              <h3 className="font-semibold mb-2">No se encontraron pedidos</h3>
              <p className="text-muted-foreground text-sm">
                No se encontraron pedidos para este número de teléfono. Asegúrate de haber ingresado el número correcto usado al realizar tu pedido.
              </p>
            </Card>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Tus Pedidos ({orders.length})</h3>
              </div>

              {orders.map((order) => (
                <Card
                  key={order.id}
                  className="p-4 cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleOrderSelect(order)}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h4 className="font-semibold mb-1">{getOrderTypeLabel(order.type)}</h4>
                      <p className="text-sm text-muted-foreground">#{order.id}</p>
                      {order.referenceNumber && (
                        <p className="text-sm text-muted-foreground">Ref: {order.referenceNumber}</p>
                      )}
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOrderStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>{formatOrderDate(order.createdAt)}</span>
                    {order.total && <span>S/{order.total.toFixed(2)}</span>}
                  </div>

                  {/* Quick preview based on order type */}
                  <div className="mt-2 text-sm text-muted-foreground">
                    {order.type === "DELIVERY" && order.businessName && <p>De: {order.businessName}</p>}
                    {order.type === "TRANSPORT" && order.serviceType && (
                      <p>Servicio: {order.serviceType.charAt(0).toUpperCase() + order.serviceType.slice(1)}</p>
                    )}
                    {order.type === "CUSTOM_ORDER" && order.category && (
                      <p>Categoría: {order.category.charAt(0).toUpperCase() + order.category.slice(1)}</p>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
