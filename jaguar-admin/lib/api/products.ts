import type { Product } from "@/lib/types"

// Mock data for products
const mockProducts: Product[] = [
  {
    id: "1",
    businessId: "1",
    name: "Pizza Margherita",
    category: "Pizzas",
    price: 28.5,
    description: "Pizza clásica con salsa de tomate, mozzarella fresca y albahaca",
    image: "/pizza-margherita.jpg",
    preparationTime: 25,
    promoted: true,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    businessId: "1",
    name: "Pizza Pepperoni",
    category: "Pizzas",
    price: 32.0,
    description: "Pizza con salsa de tomate, mozzarella y pepperoni premium",
    image: "/pizza-pepperoni.jpg",
    preparationTime: 25,
    promoted: false,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "3",
    businessId: "1",
    name: "Lasagna Bolognesa",
    category: "Pastas",
    price: 24.9,
    description: "Lasagna casera con carne bolognesa y queso gratinado",
    preparationTime: 35,
    promoted: false,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "4",
    businessId: "2",
    name: "Sashimi Salmón",
    category: "Sashimi",
    price: 45.0,
    description: "Cortes frescos de salmón premium, 8 piezas",
    image: "/sashimi-salmon.jpg",
    preparationTime: 15,
    promoted: true,
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-16T10:00:00Z",
  },
  {
    id: "5",
    businessId: "2",
    name: "Maki California",
    category: "Makis",
    price: 38.5,
    description: "Rollo con cangrejo, palta y pepino, cubierto con sésamo",
    image: "/maki-california.jpg",
    preparationTime: 20,
    promoted: false,
    createdAt: "2024-01-16T10:00:00Z",
    updatedAt: "2024-01-16T10:00:00Z",
  },
  {
    id: "6",
    businessId: "3",
    name: "Burger Clásica",
    category: "Hamburguesas",
    price: 22.9,
    description: "Carne de res, lechuga, tomate, cebolla y salsa especial",
    image: "/burger-classic.jpg",
    preparationTime: 18,
    promoted: false,
    createdAt: "2024-01-17T10:00:00Z",
    updatedAt: "2024-01-17T10:00:00Z",
  },
]

export const productsApi = {
  getAll: async (filters?: {
    businessId?: string
    category?: string
    search?: string
    promoted?: boolean
  }): Promise<Product[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500))

    let filtered = [...mockProducts]

    if (filters?.businessId) {
      filtered = filtered.filter((p) => p.businessId === filters.businessId)
    }

    if (filters?.category) {
      filtered = filtered.filter((p) => p.category === filters.category)
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.category.toLowerCase().includes(search) ||
          p.description?.toLowerCase().includes(search),
      )
    }

    if (filters?.promoted !== undefined) {
      filtered = filtered.filter((p) => p.promoted === filters.promoted)
    }

    return filtered.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  },

  getById: async (id: string): Promise<Product | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockProducts.find((product) => product.id === id) || null
  },

  getByBusinessId: async (businessId: string): Promise<Product[]> => {
    await new Promise((resolve) => setTimeout(resolve, 400))
    return mockProducts.filter((product) => product.businessId === businessId)
  },

  getCategories: async (businessId?: string): Promise<string[]> => {
    await new Promise((resolve) => setTimeout(resolve, 200))
    let products = mockProducts
    if (businessId) {
      products = products.filter((p) => p.businessId === businessId)
    }
    const categories = [...new Set(products.map((p) => p.category))]
    return categories.sort()
  },

  create: async (data: Omit<Product, "id" | "createdAt" | "updatedAt">): Promise<Product> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const newProduct: Product = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockProducts.push(newProduct)
    return newProduct
  },

  update: async (id: string, data: Partial<Omit<Product, "id" | "createdAt">>): Promise<Product> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockProducts.findIndex((product) => product.id === id)
    if (index === -1) throw new Error("Product not found")

    mockProducts[index] = {
      ...mockProducts[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mockProducts[index]
  },

  delete: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockProducts.findIndex((product) => product.id === id)
    if (index === -1) throw new Error("Product not found")
    mockProducts.splice(index, 1)
  },
}
