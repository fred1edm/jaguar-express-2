"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { createTransportRequest, SERVICE_TYPES, VEHICLE_TYPES, type TransportRequest } from "@/lib/transport-api"

export function TransportTab() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<{ id: string; referenceNumber: string } | null>(null)

  const [formData, setFormData] = useState<TransportRequest>({
    serviceType: "",
    vehicleType: "",
    origin: "",
    destination: "",
    description: "",
    customerInfo: {
      name: "",
      phone: "",
    },
    scheduledDate: "",
    notes: "",
  })

  const handleInputChange = (field: keyof TransportRequest, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleCustomerInfoChange = (field: keyof TransportRequest["customerInfo"], value: string) => {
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
      !formData.serviceType ||
      !formData.vehicleType ||
      !formData.origin ||
      !formData.destination ||
      !formData.description ||
      !formData.customerInfo.name ||
      !formData.customerInfo.phone
    ) {
      setError("Por favor completa todos los campos requeridos")
      return
    }

    try {
      setLoading(true)
      setError(null)

      const requestData = {
        ...formData,
        scheduledDate: formData.scheduledDate || undefined,
        notes: formData.notes || undefined,
      }

      const result = await createTransportRequest(requestData)
      setSuccess({ id: result.id, referenceNumber: result.referenceNumber })

      // Reset form
      setFormData({
        serviceType: "",
        vehicleType: "",
        origin: "",
        destination: "",
        description: "",
        customerInfo: {
          name: "",
          phone: "",
        },
        scheduledDate: "",
        notes: "",
      })
    } catch (err) {
      setError("Error al enviar la solicitud de transporte. Por favor intenta de nuevo.")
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
            <span className="text-4xl">🚛</span>
          </div>

          <h2 className="font-serif text-2xl font-semibold mb-4">¡Solicitud Enviada!</h2>

          <Card className="p-6 mb-6">
            <div className="space-y-3">
              <div>
                <span className="text-sm text-muted-foreground">Número de Referencia</span>
                <p className="font-mono font-semibold text-lg">{success.referenceNumber}</p>
              </div>

              <div>
                <span className="text-sm text-muted-foreground">ID de Solicitud</span>
                <p className="font-mono text-sm">{success.id}</p>
              </div>

              <div className="border-t border-border pt-3">
                <p className="text-sm text-muted-foreground mb-2">
                  Tu solicitud de transporte ha sido enviada exitosamente.
                </p>
                <p className="text-sm text-muted-foreground">
                  Te contactaremos pronto para confirmar detalles y proporcionar una cotización.
                </p>
              </div>
            </div>
          </Card>

          <div className="space-y-3">
            <Button onClick={handleStartOver} className="w-full" size="lg">
              Enviar Otra Solicitud
            </Button>

            <p className="text-xs text-muted-foreground">Guarda el número de referencia para rastrear tu solicitud</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-4 pb-32">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-semibold mb-2">Transporte y Mudanzas</h2>
        <p className="text-muted-foreground">Solicita servicios de transporte y mudanzas</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Service Type */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Tipo de Servicio *</h3>
          <div className="grid grid-cols-1 gap-3">
            {SERVICE_TYPES.map((service) => (
              <label key={service.value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="serviceType"
                  value={service.value}
                  checked={formData.serviceType === service.value}
                  onChange={(e) => handleInputChange("serviceType", e.target.value)}
                  className="w-4 h-4 text-primary"
                />
                <span className="font-medium">{service.label}</span>
              </label>
            ))}
          </div>
        </Card>

        {/* Vehicle Type */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Tipo de Vehículo *</h3>
          <div className="grid grid-cols-1 gap-3">
            {VEHICLE_TYPES.map((vehicle) => (
              <label key={vehicle.value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="vehicleType"
                  value={vehicle.value}
                  checked={formData.vehicleType === vehicle.value}
                  onChange={(e) => handleInputChange("vehicleType", e.target.value)}
                  className="w-4 h-4 text-primary"
                />
                <span className="font-medium">{vehicle.label}</span>
              </label>
            ))}
          </div>
        </Card>

        {/* Locations */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Ubicaciones de Recojo y Entrega *</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Dirección de Recojo (Origen)</label>
              <textarea
                required
                value={formData.origin}
                onChange={(e) => handleInputChange("origin", e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Ingresa la dirección completa de recojo con referencias"
                rows={3}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Dirección de Entrega (Destino)</label>
              <textarea
                required
                value={formData.destination}
                onChange={(e) => handleInputChange("destination", e.target.value)}
                className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                placeholder="Ingresa la dirección completa de entrega con referencias"
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Description */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">¿Qué necesita ser transportado? *</h3>
          <textarea
            required
            value={formData.description}
            onChange={(e) => handleInputChange("description", e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Describe los artículos a transportar (tamaño, peso, cantidad, requisitos especiales de manejo)"
            rows={4}
          />
        </Card>

        {/* Customer Information */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Información de Contacto *</h3>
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
          </div>
        </Card>

        {/* Scheduled Date */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Fecha y Hora Preferida (Opcional)</h3>
          <input
            type="datetime-local"
            value={formData.scheduledDate}
            onChange={(e) => handleInputChange("scheduledDate", e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring"
            min={new Date().toISOString().slice(0, 16)}
          />
          <p className="text-sm text-muted-foreground mt-2">
            Deja vacío para disponibilidad inmediata o especifica tu fecha y hora preferida
          </p>
        </Card>

        {/* Additional Notes */}
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Notas Adicionales (Opcional)</h3>
          <textarea
            value={formData.notes}
            onChange={(e) => handleInputChange("notes", e.target.value)}
            className="w-full px-3 py-2 bg-input border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-ring resize-none"
            placeholder="Cualquier instrucción especial, requisitos de acceso o información adicional"
            rows={3}
          />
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
          {loading ? "Enviando Solicitud..." : "Enviar Solicitud de Transporte"}
        </Button>
      </div>
    </div>
  )
}
