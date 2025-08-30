"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useCartStore } from "@/lib/cart-store"
import { Trash2, ShoppingBag, ArrowLeft } from "lucide-react"

interface CartProps {
  onBack: () => void
  onCheckout: () => void
}

export function Cart({ onBack, onCheckout }: CartProps) {
  const { items, deliveryFee, updateQuantity, updateNotes, removeItem, getSubtotal, getTotal, clearCart } =
    useCartStore()

  const subtotal = getSubtotal()
  const total = getTotal()

  if (items.length === 0) {
    return (
      <div className="p-4 fade-in">
        <Button variant="ghost" onClick={onBack} className="mb-4 hover:scale-105 transition-transform">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Card className="p-8 text-center glass-effect border-0 shadow-xl">
          <div className="mb-4">
            <ShoppingBag className="w-16 h-16 mx-auto text-gray-300 mb-4" />
          </div>
          <p className="text-muted-foreground mb-6 text-lg">Tu carrito está vacío</p>
          <Button onClick={onBack} className="gradient-primary text-white hover:scale-105 transition-all duration-200 shadow-lg">
            Explorar Restaurantes
          </Button>
        </Card>
      </div>
    )
  }

  return (
    <div className="p-4 pb-32 fade-in">
      <div className="flex items-center justify-between mb-6 slide-down">
        <Button variant="ghost" onClick={onBack} className="hover:scale-105 transition-all duration-200">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver
        </Button>
        <Button 
          variant="ghost" 
          onClick={clearCart} 
          className="text-destructive hover:bg-red-50 hover:scale-105 transition-all duration-200"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Vaciar Carrito
        </Button>
      </div>

      <h2 className="font-serif text-2xl font-semibold mb-6 slide-up">Tu Pedido</h2>

      {/* Cart Items */}
      <div className="space-y-4 mb-6">
        {items.map((item, index) => (
          <Card 
            key={item.id} 
            className="p-4 glass-effect border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] slide-up"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-semibold mb-1 text-gray-800">{item.name}</h3>
                <p className="text-orange-600 font-bold mb-3 text-lg">S/{item.price}</p>

                {/* Quantity Controls */}
                <div className="flex items-center gap-3 mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-10 h-10 p-0 rounded-full border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 hover:scale-110"
                  >
                    <span className="text-lg font-bold">-</span>
                  </Button>
                  <span className="font-bold w-12 text-center text-lg bg-orange-50 py-2 px-3 rounded-lg">
                    {item.quantity}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-10 h-10 p-0 rounded-full border-2 border-orange-200 hover:border-orange-400 hover:bg-orange-50 transition-all duration-200 hover:scale-110"
                  >
                    <span className="text-lg font-bold">+</span>
                  </Button>
                </div>

                {/* Notes */}
                <textarea
                  placeholder="Instrucciones especiales..."
                  value={item.notes || ""}
                  onChange={(e) => updateNotes(item.id, e.target.value)}
                  className="w-full px-4 py-3 text-sm bg-white/80 border-2 border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-orange-400 transition-all duration-200"
                  rows={2}
                />
              </div>

              <div className="text-right">
                <p className="font-bold mb-3 text-xl text-gray-800">S/{(item.price * item.quantity).toFixed(2)}</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(item.id)}
                  className="text-red-500 hover:text-red-700 hover:bg-red-50 transition-all duration-200 hover:scale-105 rounded-lg p-2"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Order Summary */}
      <Card className="p-6 mb-6 glass-effect border-0 shadow-xl slide-up">
        <h3 className="font-bold mb-4 text-xl text-gray-800">Resumen del Pedido</h3>
        <div className="space-y-3">
          <div className="flex justify-between text-lg">
            <span className="text-gray-600">Subtotal</span>
            <span className="font-semibold">S/{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg">
            <span className="text-gray-600">Costo de Envío</span>
            <span className="font-semibold">S/{deliveryFee.toFixed(2)}</span>
          </div>
          <div className="border-t-2 border-orange-200 pt-3 mt-3">
            <div className="flex justify-between font-bold text-xl">
              <span className="text-gray-800">Total</span>
              <span className="text-orange-600">S/{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Checkout Button */}
      <div className="fixed bottom-20 left-4 right-4 slide-up">
        <Button 
          onClick={onCheckout} 
          className="w-full py-6 text-lg font-bold shadow-2xl gradient-primary text-white hover:scale-105 transition-all duration-300 rounded-2xl" 
          size="lg"
        >
          Proceder al Pago • S/{total.toFixed(2)}
        </Button>
      </div>
    </div>
  )
}
