import type { Zone } from "@/lib/types"

// Mock data for zones - replace with real API calls
const mockZones: Zone[] = [
  {
    id: "1",
    name: "Centro de Lima",
    slug: "centro-lima",
    order: 1,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "2",
    name: "Miraflores",
    slug: "miraflores",
    order: 2,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "3",
    name: "San Isidro",
    slug: "san-isidro",
    order: 3,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
  {
    id: "4",
    name: "Barranco",
    slug: "barranco",
    order: 4,
    createdAt: "2024-01-15T10:00:00Z",
    updatedAt: "2024-01-15T10:00:00Z",
  },
]

export const zonesApi = {
  getAll: async (): Promise<Zone[]> => {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 500))
    return mockZones.sort((a, b) => a.order - b.order)
  },

  getById: async (id: string): Promise<Zone | null> => {
    await new Promise((resolve) => setTimeout(resolve, 300))
    return mockZones.find((zone) => zone.id === id) || null
  },

  create: async (data: Omit<Zone, "id" | "createdAt" | "updatedAt">): Promise<Zone> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const newZone: Zone = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    mockZones.push(newZone)
    return newZone
  },

  update: async (id: string, data: Partial<Omit<Zone, "id" | "createdAt">>): Promise<Zone> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockZones.findIndex((zone) => zone.id === id)
    if (index === -1) throw new Error("Zone not found")

    mockZones[index] = {
      ...mockZones[index],
      ...data,
      updatedAt: new Date().toISOString(),
    }
    return mockZones[index]
  },

  delete: async (id: string): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    const index = mockZones.findIndex((zone) => zone.id === id)
    if (index === -1) throw new Error("Zone not found")
    mockZones.splice(index, 1)
  },

  reorder: async (zones: { id: string; order: number }[]): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    zones.forEach(({ id, order }) => {
      const zone = mockZones.find((z) => z.id === id)
      if (zone) {
        zone.order = order
        zone.updatedAt = new Date().toISOString()
      }
    })
  },
}
