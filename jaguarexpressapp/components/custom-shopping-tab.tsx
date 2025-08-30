"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  createCustomOrder,
  SHOPPING_CATEGORIES,
  URGENCY_OPTIONS,
  type CustomOrderRequest,
} from "@/lib/custom-shopping-api"

export function CustomShoppingTab() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string } | null>(null)

  const [formData, setFormData] = useState<CustomOrderRequest>({
    description: "",
    category: "tienda",
    urgency: "NORMAL",
    customerInfo: {
      name: "",
      phone: "",
      address: "",
    },
    notes: "",
  })

  const handleInputChange = (field: keyof CustomOrderRequest, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleCustomerInfoChange = (field: keyof CustomOrderRequest["customerInfo"], value: string) => {
    setFormData((prev) => ({
      ...prev,
      customerInfo: {
        ...prev.customerInfo,
        [field]: value,
      },
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (
      !formData.description ||
      !formData.category ||
      !formData.urgency ||
      !formData.customerInfo.name ||
      !formData.customerInfo.phone ||
      !formData.customerInfo.address
    ) {
      setError("Por favor completa todos los campos requeridos")
      return
    }

    if (formData.description.length < 10) {
      setError("Por favor proporciona una descripción más detallada (al menos 10 caracteres)")
      return
    }

    try {
      setLoading(true)
      setError(null)

      const requestData = {
        ...formData,
        notes: formData.notes || undefined,
      }

      const result = await createCustomOrder(requestData)
      setSuccess({ id: result.id })

      // Reset form
      setFormData({
        description: "",
        category: "tienda",
        urgency: "NORMAL",
        customerInfo: {
          name: "",
          phone: "",
          address: "",
        },
        notes: "",
      })
    } catch (err) {
      setError("Error al enviar el pedido personalizado. Por favor intenta de nuevo.")
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleStartOver = () => {
    setSuccess(null)
    setError(null)
  }

  // Success state
  if (success) {
    return (
      <div className="p-4">
        <div className="text-center py-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl">🛍️</span>
          </div>

          <h2 className="font-serif text-2xl font-semibold mb-4">¡Pedido Enviado!</h2>

          <Card className="p-6 mb-6">
            <div className="space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">ID del Pedido</span>
                <p className="font-mono font-semibold text-lg">{success.id}</p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-sm text-muted-foreground mb-2">
                  Tu solicitud de compra personalizada ha sido enviada exitosamente.
                </p>
                <p className="text-sm text-muted-foreground">
                  Te contactaremos para confirmar los artículos y proporcionar una cotización antes de realizar la compra.
                </p>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <Button onClick={handleStartOver} className="w-full" size="lg">
              Enviar Otra Solicitud
            </Button>

            <p className="text-xs text-muted-foreground">Guarda este ID de pedido para rastrear tu solicitud</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 pb-32">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-semibold mb-2">Compras Personalizadas</h2>
        <p className="text-muted-foreground">Solicita compras personalizadas y encargos</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* What to Buy */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">¿Qué necesitas que compremos? *</h3>
          <textarea
            required
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Describe lo que necesitas que compremos. Sé lo más específico posible incluyendo marcas, cantidades, tamaños, etc."
            rows={4}
          />
          <p className="text-sm text-muted-foreground mt-2">
            Ejemplo: &quot;2 botellas de Panadol Extra, 1kg de arroz, 500ml de aceite de oliva, marca específica si es necesario&quot;
          </p>
        </Card>

        {/* Category */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Categoría de Compras *</h3>
          <div className="grid grid-cols-2 gap-3">
            {SHOPPING_CATEGORIES.map((category) => (
              <label
                key={category.value}
                className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.category === category.value
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <input
                  type="radio"
                  name="category"
                  value={category.value}
                  checked={formData.category === category.value}
                  onChange={(e) => handleInputChange("category", e.target.value)}
                  className="sr-only"
                />
                <span className="text-2xl">{category.icon}</span>
                <span className="font-medium">{category.label}</span>
              </label>
            ))}
          </div>
        </Card>

        {/* Urgency */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Nivel de Urgencia *</h3>
          <div className="space-y-3">
            {URGENCY_OPTIONS.map((urgency) => (
              <label
                key={urgency.value}
                className={`flex items-start gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.urgency === urgency.value
                    ? "border-primary bg-primary/10"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <input
                  type="radio"
                  name="urgency"
                  value={urgency.value}
                  checked={formData.urgency === urgency.value}
                  onChange={(e) => handleInputChange("urgency", e.target.value)}
                  className="w-4 h-4 text-primary mt-1"
                />
                <div>
                  <span className="font-medium block">{urgency.label}</span>
                  <span className="text-sm text-muted-foreground">{urgency.description}</span>
                </div>
              </label>
            ))}
          </div>
        </Card>

        {/* Customer Information */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Información de Contacto y Delivery *</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre Completo</label>
              <input
                type="text"
                required
                value={formData.customerInfo.name}
                onChange={(e) => handleCustomerInfoChange("name", e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Ingresa tu nombre completo"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Número de Teléfono</label>
              <input
                type="tel"
                required
                value={formData.customerInfo.phone}
                onChange={(e) => handleCustomerInfoChange("phone", e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Ingresa tu número de teléfono"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Dirección de Delivery</label>
              <textarea
                required
                value={formData.customerInfo.address}
                onChange={(e) => handleCustomerInfoChange("address", e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Ingresa tu dirección completa de delivery con referencias"
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Additional Notes */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Notas Adicionales (Opcional)</h3>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange("notes", e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Cualquier instrucción especial, tiendas preferidas, límites de presupuesto o información adicional"
            rows={3}
          />
        </Card>

        {/* Important Information */}
        <Card className="p-4 bg-muted/50">
          <h3 className="font-semibold mb-4">Cómo funciona:</h3>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Te contactaremos para confirmar los artículos y proporcionar una cotización</li>
            <li>• El pago se requiere antes de comenzar las compras</li>
            <li>• Enviaremos fotos de los artículos antes de la compra si se solicita</li>
            <li>• La tarifa de entrega se calculará según la distancia</li>
            <li>• Los pedidos urgentes pueden tener tarifas adicionales</li>
          </ul>
        </Card>

        {error && (
          <Card className="p-4 bg-destructive/10 border-destructive/20">
            <p className="text-destructive text-sm">{error}</p>
          </Card>
        )}
      </form>

      {/* Submit Button */}
      <div className="fixed bottom-20 left-4 right-4">
        <Button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 text-lg font-semibold shadow-lg"
          size="lg"
        >
          {loading ? "Enviando Solicitud..." : "Enviar Solicitud de Compras"}
        </Button>
      </div>
    </div>
  )
}
