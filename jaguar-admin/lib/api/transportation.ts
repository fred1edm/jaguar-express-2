import type { ServicioTransporte, TipoVehiculo, SolicitudTransporte } from "@/lib/types"

// Mock data for transportation service
const mockTransportService: ServicioTransporte = {
  id: "transport-service-1",
  enabled: false,
  publicDescription: "Servicio de transporte y mudanzas disponible en toda la ciudad",
  schedule: {
    "0": { open: "08:00", close: "20:00", enabled: true }, // Domingo
    "1": { open: "07:00", close: "22:00", enabled: true }, // Lunes
    "2": { open: "07:00", close: "22:00", enabled: true }, // Martes
    "3": { open: "07:00", close: "22:00", enabled: true }, // Miércoles
    "4": { open: "07:00", close: "22:00", enabled: true }, // Jueves
    "5": { open: "07:00", close: "23:00", enabled: true }, // Viernes
    "6": { open: "08:00", close: "23:00", enabled: true }, // Sábado
  },
  pricingMode: "ZONES",
  policies: {
    freeWaitMinutes: 5,
    requirePickupPhotos: true,
    maxVolumeNote: "Máximo 2m³ por viaje. Para cargas mayores, contactar directamente.",
  },
  status: "DRAFT",
  visibleInClient: false,
  createdAt: "2024-01-15T10:00:00Z",
  updatedAt: "2024-01-15T10:00:00Z",
}

const mockVehicleTypes: TipoVehiculo[] = [
  {
    id: "vehicle-1",
    name: "Moto",
    capacityLabel: "hasta 15 kg",
    imageUrl: "/vehicle-moto.png",
    enabled: true,
    order: 1,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "vehicle-2",
    name: "Mototaxi",
    capacityLabel: "hasta 50 kg",
    imageUrl: "/vehicle-mototaxi.png",
    enabled: true,
    order: 2,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "vehicle-3",
    name: "Furgón",
    capacityLabel: "hasta 500 kg",
    imageUrl: "/vehicle-furgon.png",
    enabled: true,
    order: 3,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "vehicle-4",
    name: "Camión",
    capacityLabel: "hasta 2000 kg",
    imageUrl: "/vehicle-camion.png",
    enabled: false,
    order: 4,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
]

const mockTransportRequests: SolicitudTransporte[] = [
  {
    id: "req-1",
    createdAt: "2024-01-20T14:30:00Z",
    status: "ENTREGADO",
    vehicleTypeId: "vehicle-2",
    originText: "Av. Larco 123, Miraflores",
    destinationText: "Jr. Cusco 456, Cercado de Lima",
    zoneText: "Miraflores → Cercado de Lima",
    customerInfo: {
      name: "María González",
      phone: "+51987654321",
      email: "maria@email.com",
    },
    priceEstimate: 25.5,
    updatedAt: "2024-01-20T15:45:00Z",
  },
  {
    id: "req-2",
    createdAt: "2024-01-20T16:15:00Z",
    status: "PENDIENTE",
    vehicleTypeId: "vehicle-3",
    originText: "Av. Brasil 789, Breña",
    destinationText: "Av. Universitaria 321, San Martín de Porres",
    zoneText: "Breña → San Martín de Porres",
    customerInfo: {
      name: "Carlos Ruiz",
      phone: "+51912345678",
    },
    priceEstimate: 45.0,
    updatedAt: "2024-01-20T16:15:00Z",
  },
]

// Transportation Service API
export const transportationApi = {
  // Service Configuration
  getService: async (): Promise<ServicioTransporte> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    return mockTransportService
  },

  updateService: async (data: Partial<ServicioTransporte>): Promise<ServicioTransporte> => {
    await new Promise((resolve) => setTimeout(resolve, 800))
    return { ...mockTransportService, ...data, updatedAt: new Date().toISOString() }
  },

  // Vehicle Types
  getVehicleTypes: async (): Promise<TipoVehiculo[]> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockVehicleTypes.sort((a, b) => a.order - b.order)
  },

  createVehicleType: async (data: Omit<TipoVehiculo, "id" | "createdAt" | "updatedAt">): Promise<TipoVehiculo> => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const newVehicle: TipoVehiculo = {
      ...data,
      id: `vehicle-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockVehicleTypes.push(newVehicle)
    return newVehicle
  },

  updateVehicleType: async (id: string, data: Partial<TipoVehiculo>): Promise<TipoVehiculo> => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const index = mockVehicleTypes.findIndex((v) => v.id === id)
    if (index === -1) throw new Error("Tipo de vehículo no encontrado")

    mockVehicleTypes[index] = { ...mockVehicleTypes[index], ...data, updatedAt: new Date().toISOString() }
    return mockVehicleTypes[index]
  },

  deleteVehicleType: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    const index = mockVehicleTypes.findIndex((v) => v.id === id)
    if (index === -1) throw new Error("Tipo de vehículo no encontrado")
    mockVehicleTypes.splice(index, 1)
  },

  // Transport Requests
  getTransportRequests: async (filters?: {
    status?: string
    vehicleTypeId?: string
    dateFrom?: string
    dateTo?: string
  }): Promise<SolicitudTransporte[]> => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    let filtered = [...mockTransportRequests]

    if (filters?.status) {
      filtered = filtered.filter((req) => req.status === filters.status)
    }
    if (filters?.vehicleTypeId) {
      filtered = filtered.filter((req) => req.vehicleTypeId === filters.vehicleTypeId)
    }

    return filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  },

  cancelTransportRequest: async (id: string, reason: string, comment?: string): Promise<SolicitudTransporte> => {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const index = mockTransportRequests.findIndex((req) => req.id === id)
    if (index === -1) throw new Error("Solicitud no encontrada")

    mockTransportRequests[index] = {
      ...mockTransportRequests[index],
      status: "CANCELADO",
      cancelReason: reason as any,
      canceledBy: "ADMIN",
      canceledAt: new Date().toISOString(),
      cancelComment: comment,
      updatedAt: new Date().toISOString(),
    }

    return mockTransportRequests[index]
  },
}
