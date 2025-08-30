// Transport API functions

export interface TransportRequest {
  serviceType: string
  vehicleType: string
  origin: string
  destination: string
  description: string
  customerInfo: {
    name: string
    phone: string
  }
  scheduledDate?: string
  notes?: string
}

export interface TransportRequestResponse {
  id: string
  referenceNumber: string
  message: string
}

export async function createTransportRequest(requestData: TransportRequest): Promise<TransportRequestResponse> {
  const response = await fetch("/api/orders/transport-requests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestData),
  })

  if (!response.ok) {
    throw new Error("Failed to create transport request")
  }

  return response.json()
}

// Service and vehicle type options
export const SERVICE_TYPES = [
  { value: "mudanza", label: "Mudanza" },
  { value: "carga", label: "Transporte de Carga" },
  { value: "delivery", label: "Entrega de Paquetes" },
  { value: "furniture", label: "Transporte de Muebles" },
  { value: "appliances", label: "Transporte de Electrodomésticos" },
  { value: "construction", label: "Materiales de Construcción" },
  { value: "other", label: "Otro" },
]

export const VEHICLE_TYPES = [
  { value: "moto", label: "Motocicleta" },
  { value: "auto", label: "Auto" },
  { value: "furgon", label: "Furgón" },
  { value: "camion-pequeno", label: "Camión Pequeño" },
  { value: "camion-mediano", label: "Camión Mediano" },
  { value: "camion-grande", label: "Camión Grande" },
  { value: "trailer", label: "Tráiler" },
]
