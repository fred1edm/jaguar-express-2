import { z } from "zod"

export const promotionSchema = z
  .object({
    name: z.string().min(1, "El nombre es requerido"),
    description: z.string().min(1, "La descripción es requerida"),
    businessId: z.string().min(1, "El restaurante es requerido"),
    discountType: z.enum(["PERCENTAGE", "FIXED_AMOUNT"], {
      required_error: "El tipo de descuento es requerido",
    }),
    discountValue: z.number().min(0.01, "El valor del descuento debe ser mayor a 0"),
    minimumOrder: z.number().min(0).optional(),
    validFrom: z.date({
      required_error: "La fecha de inicio es requerida",
    }),
    validTo: z.date({
      required_error: "La fecha de fin es requerida",
    }),
    usageLimit: z.number().min(1).optional(),
    imageUrl: z.string().url().optional().or(z.literal("")),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.validTo > data.validFrom, {
    message: "La fecha de fin debe ser posterior a la fecha de inicio",
    path: ["validTo"],
  })
  .refine(
    (data) => {
      if (data.discountType === "PERCENTAGE") {
        return data.discountValue <= 100
      }
      return true
    },
    {
      message: "El porcentaje no puede ser mayor a 100%",
      path: ["discountValue"],
    },
  )

export type Promotion = {
  id: string
  name: string
  description: string
  businessId: string
  businessName: string
  discountType: "PERCENTAGE" | "FIXED_AMOUNT"
  discountValue: number
  minimumOrder?: number
  validFrom: Date
  validTo: Date
  usageLimit?: number
  usedCount: number
  imageUrl?: string
  isActive: boolean
  createdAt: Date
  updatedAt: Date
}

// Mock data
const mockPromotions: Promotion[] = [
  {
    id: "1",
    name: "20% de descuento en pizzas",
    description: "Descuento especial en todas nuestras pizzas familiares",
    businessId: "1",
    businessName: "Pizzería Don Mario",
    discountType: "PERCENTAGE",
    discountValue: 20,
    minimumOrder: 50,
    validFrom: new Date("2024-01-01"),
    validTo: new Date("2024-12-31"),
    usageLimit: 100,
    usedCount: 23,
    imageUrl: "/pizza-promotion.jpg",
    isActive: true,
    createdAt: new Date("2024-01-01"),
    updatedAt: new Date("2024-01-01"),
  },
  {
    id: "2",
    name: "S/ 10 de descuento",
    description: "Descuento fijo en pedidos mayores a S/ 80",
    businessId: "2",
    businessName: "Sushi Nikkei",
    discountType: "FIXED_AMOUNT",
    discountValue: 10,
    minimumOrder: 80,
    validFrom: new Date("2024-02-01"),
    validTo: new Date("2024-03-31"),
    usageLimit: 50,
    usedCount: 12,
    isActive: true,
    createdAt: new Date("2024-02-01"),
    updatedAt: new Date("2024-02-01"),
  },
  {
    id: "3",
    name: "Combo especial 15%",
    description: "Descuento en combos de hamburguesas",
    businessId: "3",
    businessName: "Burger House",
    discountType: "PERCENTAGE",
    discountValue: 15,
    validFrom: new Date("2024-01-15"),
    validTo: new Date("2024-02-15"),
    usedCount: 45,
    isActive: false,
    createdAt: new Date("2024-01-15"),
    updatedAt: new Date("2024-02-16"),
  },
]

export const promotionsApi = {
  getAll: async (filters?: {
    businessId?: string
    isActive?: boolean
    search?: string
  }): Promise<Promotion[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500))

    let filtered = [...mockPromotions]

    if (filters?.businessId) {
      filtered = filtered.filter((p) => p.businessId === filters.businessId)
    }

    if (filters?.isActive !== undefined) {
      filtered = filtered.filter((p) => p.isActive === filters.isActive)
    }

    if (filters?.search) {
      const search = filters.search.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(search) ||
          p.description.toLowerCase().includes(search) ||
          p.businessName.toLowerCase().includes(search),
      )
    }

    return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  },

  getById: async (id: string): Promise<Promotion | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockPromotions.find((p) => p.id === id) || null
  },

  create: async (data: z.infer<typeof promotionSchema>): Promise<Promotion> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const restaurant = await import("./restaurants").then((m) => m.restaurantsApi.getById(data.businessId))

    const newPromotion: Promotion = {
      id: Date.now().toString(),
      ...data,
      businessName: restaurant?.name || "Restaurante",
      usedCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    mockPromotions.unshift(newPromotion)
    return newPromotion
  },

  update: async (id: string, data: z.infer<typeof promotionSchema>): Promise<Promotion> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    const index = mockPromotions.findIndex((p) => p.id === id)
    if (index === -1) throw new Error("Promoción no encontrada")

    const restaurant = await import("./restaurants").then((m) => m.restaurantsApi.getById(data.businessId))

    mockPromotions[index] = {
      ...mockPromotions[index],
      ...data,
      businessName: restaurant?.name || "Restaurante",
      updatedAt: new Date(),
    }

    return mockPromotions[index]
  },

  delete: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500))

    const index = mockPromotions.findIndex((p) => p.id === id)
    if (index === -1) throw new Error("Promoción no encontrada")

    mockPromotions.splice(index, 1)
  },

  toggleActive: async (id: string): Promise<Promotion> => {
    await new Promise((resolve) => setTimeout(resolve, 300))

    const promotion = mockPromotions.find((p) => p.id === id)
    if (!promotion) throw new Error("Promoción no encontrada")

    promotion.isActive = !promotion.isActive
    promotion.updatedAt = new Date()

    return promotion
  },
}
