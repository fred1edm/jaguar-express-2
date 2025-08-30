"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useCartStore } from "@/lib/cart-store"
import { createOrder, type CustomerInfo } from "@/lib/api"

interface CheckoutProps {
  onBack: () => void
  onOrderComplete: (orderId: string) => void
}

export function Checkout({ onBack, onOrderComplete }: CheckoutProps) {
  const { items, businessId, deliveryFee, getTotal, clearCart } = useCartStore()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: "",
    phone: "",
    address: "",
  })

  const [paymentMethod, setPaymentMethod] = useState<"EFECTIVO" | "YAPE" | "PLIN">("EFECTIVO")
  const [paymentProof, setPaymentProof] = useState("")
  const [notes, setNotes] = useState("")

  const total = getTotal()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!businessId) {
      setError("No se seleccionó ningún negocio")
      return
    }

    if (!customerInfo.name || !customerInfo.phone || !customerInfo.address) {
      setError("Por favor completa toda la información del cliente")
      return
    }

    try {
      setLoading(true)
      setError(null)

      const orderData = {
        type: "DELIVERY" as const,
        businessId,
        customerInfo,
        items: items.map((item) => ({
          id: item.id,
          quantity: item.quantity,
          notes: item.notes,
        })),
        paymentMethod,
        paymentProof: paymentProof || undefined,
        notes: notes || undefined,
      }

      const result = await createOrder(orderData)
      clearCart()
      onOrderComplete(result.id)
    } catch (err) {
      setError("Error al crear el pedido. Por favor intenta de nuevo.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-4 pb-32">
      <Button variant="ghost" onClick={onBack} className="mb-6">
        ← Volver al Carrito
      </Button>

      <h2 className="font-serif text-2xl font-semibold mb-6">Finalizar Compra</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Customer Information */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Información de Delivery</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre Completo</label>
              <input
                type="text"
                required
                value={customerInfo.name}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Ingresa tu nombre completo"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Número de Teléfono</label>
              <input
                type="tel"
                required
                value={customerInfo.phone}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Ingresa tu número de teléfono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Dirección de Delivery</label>
              <textarea
                required
                value={customerInfo.address}
                onChange={(e) => setCustomerInfo((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Ingresa tu dirección completa de delivery"
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Payment Method */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Método de Pago</h3>
          <div className="space-y-3">
            {(["EFECTIVO", "YAPE", "PLIN"] as const).map((method) => (
              <label key={method} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="paymentMethod"
                  value={method}
                  checked={paymentMethod === method}
                  onChange={(e) => setPaymentMethod(e.target.value as typeof method)}
                  className="w-4 h-4 text-primary"
                />
                <span className="font-medium">{method}</span>
              </label>
            ))}
          </div>

          {(paymentMethod === "YAPE" || paymentMethod === "PLIN") && (
            <div className="mt-4">
              <label className="block text-sm font-medium mb-2">Comprobante de Pago (Opcional)</label>
              <input
                type="text"
                value={paymentProof}
                onChange={(e) => setPaymentProof(e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="ID de transacción o número de referencia"
              />
            </div>
          )}
        </Card>

        {/* Order Notes */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Notas del Pedido (Opcional)</h3>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Cualquier instrucción especial para tu pedido..."
            rows={3}
          />
        </Card>

        {/* Order Summary */}
        <Card className="p-4">
          <h3 className="font-semibold mb-3">Resumen del Pedido</h3>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.quantity}x {item.name}
                </span>
                <span>S/{(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="flex justify-between text-sm">
              <span>Costo de Delivery</span>
              <span>S/{deliveryFee.toFixed(2)}</span>
            </div>
            <div className="border-t border-border pt-2 mt-2">
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>S/{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </Card>

        {error && (
          <Card className="p-4 bg-destructive/10 border-destructive/20">
            <p className="text-destructive text-sm">{error}</p>
          </Card>
        )}
      </form>

      {/* Place Order Button */}
      <div className="fixed bottom-20 left-4 right-4">
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 text-lg font-semibold shadow-lg"
          size="lg"
        >
          {loading ? "Realizando Pedido..." : `Realizar Pedido • S/${total.toFixed(2)}`}
        </Button>
      </div>
    </div>
  )
}
