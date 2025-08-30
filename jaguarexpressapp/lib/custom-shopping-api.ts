// Custom Shopping API functions

export interface CustomOrderRequest {
  description: string
  category: "farmacia" | "tienda" | "mercado" | "otros"
  urgency: "NORMAL" | "URGENTE"
  customerInfo: {
    name: string
    phone: string
    address: string
  }
  notes?: string
}

export interface CustomOrderResponse {
  id: string
  message: string
}

export async function createCustomOrder(orderData: CustomOrderRequest): Promise<CustomOrderResponse> {
  const response = await fetch("/api/orders/custom-orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderData),
  })

  if (!response.ok) {
    throw new Error("Failed to create custom order")
  }

  return response.json()
}

// Category options
export const SHOPPING_CATEGORIES = [
  { value: "farmacia", label: "Pharmacy", icon: "💊" },
  { value: "tienda", label: "Store", icon: "🏪" },
  { value: "mercado", label: "Market", icon: "🛒" },
  { value: "otros", label: "Others", icon: "📦" },
] as const

// Urgency options
export const URGENCY_OPTIONS = [
  { value: "NORMAL", label: "Normal", description: "Standard delivery time" },
  { value: "URGENTE", label: "Urgent", description: "Priority delivery (additional fees may apply)" },
] as const
