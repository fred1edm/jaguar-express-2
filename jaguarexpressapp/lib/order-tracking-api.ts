// Order tracking API functions

export interface Order {
  id: string
  type: "DELIVERY" | "TRANSPORT" | "CUSTOM_ORDER"
  status: string
  createdAt: string
  updatedAt?: string
  customerInfo: {
    name: string
    phone: string
    address?: string
  }
  // Delivery-specific fields
  businessId?: string
  businessName?: string
  items?: Array<{
    id: string
    name: string
    quantity: number
    price: number
  }>
  deliveryFee?: number
  paymentMethod?: string
  // Transport-specific fields
  serviceType?: string
  vehicleType?: string
  origin?: string
  destination?: string
  scheduledDate?: string
  // Custom order-specific fields
  description?: string
  category?: string
  urgency?: string
  // Common fields
  notes?: string
  total?: number
  referenceNumber?: string
}

export async function fetchOrdersByPhone(phone: string): Promise<Order[]> {
  const response = await fetch(`/api/orders/phone/${encodeURIComponent(phone)}`)

  if (!response.ok) {
    if (response.status === 404) {
      return []
    }
    throw new Error("Error al obtener pedidos")
  }

  return response.json()
}

export function getOrderTypeLabel(type: OrderType): string {
  switch (type) {
    case "DELIVERY":
      return "Delivery de Restaurante"
    case "TRANSPORT":
      return "Transporte y Mudanzas"
    case "CUSTOM_ORDER":
      return "Compras Personalizadas"
    default:
      return "Pedido"
  }
}

export function getOrderStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case "pending":
    case "submitted":
      return "text-yellow-600 bg-yellow-100"
    case "confirmed":
    case "accepted":
      return "text-blue-600 bg-blue-100"
    case "preparing":
    case "in_progress":
      return "text-orange-600 bg-orange-100"
    case "ready":
    case "out_for_delivery":
      return "text-purple-600 bg-purple-100"
    case "delivered":
    case "completed":
      return "text-green-600 bg-green-100"
    case "cancelled":
    case "rejected":
      return "text-red-600 bg-red-100"
    default:
      return "text-gray-600 bg-gray-100"
  }
}

export function formatOrderDate(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)

  if (diffInHours < 1) {
    const diffInMinutes = Math.floor(diffInHours * 60)
    return `hace ${diffInMinutes} minuto${diffInMinutes !== 1 ? "s" : ""}`
  } else if (diffInHours < 24) {
    const hours = Math.floor(diffInHours)
    return `hace ${hours} hora${hours !== 1 ? "s" : ""}`
  } else {
    return date.toLocaleDateString("es-ES", {
      month: "short",
      day: "numeric",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    })
  }
}
