import type { Restaurant } from "@/lib/types"

// Mock data for restaurants
const mockRestaurants: Restaurant[] = [
  {
    id: "1",
    name: "La Pizzería Central",
    slug: "la-pizzeria-central",
    logoUrl: "/pizza-restaurant-logo.png",
    bannerUrl: "/pizza-restaurant-banner.png",
    shortDescription: "Las mejores pizzas artesanales de Lima Centro",
    zoneId: "1",
    schedule: {
      lunes: { open: "11:00", close: "23:00", enabled: true },
      martes: { open: "11:00", close: "23:00", enabled: true },
      miércoles: { open: "11:00", close: "23:00", enabled: true },
      jueves: { open: "11:00", close: "23:00", enabled: true },
      viernes: { open: "11:00", close: "24:00", enabled: true },
      sábado: { open: "12:00", close: "24:00", enabled: true },
      domingo: { open: "12:00", close: "22:00", enabled: false },
    },
    minimumOrder: 25.0,
    deliveryFee: 5.0,
    status: "PUBLISHED",
    visibleInClient: true,
    promoted: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    name: "Sushi Miraflores",
    slug: "sushi-miraflores",
    logoUrl: "/sushi-restaurant-logo.png",
    shortDescription: "Sushi fresco y auténtico estilo japonés",
    zoneId: "2",
    schedule: {
      lunes: { open: "18:00", close: "23:00", enabled: true },
      martes: { open: "18:00", close: "23:00", enabled: true },
      miércoles: { open: "18:00", close: "23:00", enabled: true },
      jueves: { open: "18:00", close: "23:00", enabled: true },
      viernes: { open: "18:00", close: "24:00", enabled: true },
      sábado: { open: "18:00", close: "24:00", enabled: true },
      domingo: { open: "18:00", close: "22:00", enabled: true },
    },
    minimumOrder: 40.0,
    deliveryFee: 8.0,
    status: "PUBLISHED",
    visibleInClient: true,
    promoted: false,
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-16T10:00:00Z",
  },
  {
    id: "3",
    name: "Burger House",
    slug: "burger-house",
    logoUrl: "/burger-restaurant-logo.png",
    shortDescription: "Hamburguesas gourmet con ingredientes premium",
    zoneId: "3",
    schedule: {
      lunes: { open: "12:00", close: "22:00", enabled: true },
      martes: { open: "12:00", close: "22:00", enabled: true },
      miércoles: { open: "12:00", close: "22:00", enabled: true },
      jueves: { open: "12:00", close: "22:00", enabled: true },
      viernes: { open: "12:00", close: "23:00", enabled: true },
      sábado: { open: "12:00", close: "23:00", enabled: true },
      domingo: { open: "12:00", close: "21:00", enabled: true },
    },
    minimumOrder: 30.0,
    deliveryFee: 6.0,
    status: "DRAFT",
    visibleInClient: false,
    promoted: false,
    createdAt: "2024-01-17T10:00:00Z",
    updatedAt: "2024-01-17T10:00:00Z",
  },
]

export const restaurantsApi = {
  getAll: async (filters?: {
    zoneId?: string
    status?: string
    search?: string
  }): Promise<Restaurant[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500))

    let filtered = [...mockRestaurants]

    if (filters?.zoneId) {
      filtered = filtered.filter((r) => r.zoneId === filters.zoneId)
    }

    if (filters?.status) {
      filtered = filtered.filter((r) => r.status === filters.status)
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        (r) =>
          r.name.toLowerCase().includes(search) ||
          r.slug.toLowerCase().includes(search) ||
          r.shortDescription?.toLowerCase().includes(search),
      )
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  },

  getById: async (id: string): Promise<Restaurant | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockRestaurants.find((restaurant) => restaurant.id === id) || null
  },

  create: async (data: Omit<Restaurant, "id" | "createdAt" | "updatedAt">): Promise<Restaurant> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const newRestaurant: Restaurant = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockRestaurants.push(newRestaurant)
    return newRestaurant
  },

  update: async (id: string, data: Partial<Omit<Restaurant, "id" | "createdAt">>): Promise<Restaurant> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockRestaurants.findIndex((restaurant) => restaurant.id === id)
    if (index === -1) throw new Error("Restaurant not found")

    mockRestaurants[index] = {
      ...mockRestaurants[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mockRestaurants[index]
  },

  delete: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockRestaurants.findIndex((restaurant) => restaurant.id === id)
    if (index === -1) throw new Error("Restaurant not found")
    mockRestaurants.splice(index, 1)
  },
}
