"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface OrderConfirmationProps {
  orderId: string
  onStartOver: () => void
}

export function OrderConfirmation({ orderId, onStartOver }: OrderConfirmationProps) {
  return (
    <div className="p-4">
      <div className="text-center py-8">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-4xl">✅</span>
        </div>

        <h2 className="font-serif text-2xl font-semibold mb-4">¡Pedido Confirmado!</h2>

        <Card className="p-6 mb-6">
          <div className="space-y-3">
            <div>
              <span className="text-sm text-muted-foreground">ID del Pedido</span>
              <p className="font-mono font-semibold text-lg">{orderId}</p>
            </div>

            <div className="border-t border-border pt-3">
              <p className="text-sm text-muted-foreground mb-2">Tu pedido ha sido confirmado y está siendo preparado.</p>
              <p className="text-sm text-muted-foreground">
                Recibirás actualizaciones por teléfono sobre el estado de tu entrega.
              </p>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          <Button onClick={onStartOver} className="w-full" size="lg">
            Pedir de Nuevo
          </Button>

          <p className="text-xs text-muted-foreground">Guarda este ID de pedido para rastrear tu entrega</p>
        </div>
      </div>
    </div>
  )
}
