import { create } from "zustand"
import { restaurantsApi, type Restaurant } from "@/lib/api/restaurants"

interface UIState {
  sidebarOpen: boolean
  loading: boolean
  setSidebarOpen: (open: boolean) => void
  setLoading: (loading: boolean) => void
}

interface RestaurantsState {
  restaurants: Restaurant[]
  loading: boolean
  loadRestaurants: () => Promise<void>
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  loading: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setLoading: (loading) => set({ loading }),
}))

export const useRestaurants = create<RestaurantsState>((set, get) => ({
  restaurants: [],
  loading: false,
  loadRestaurants: async () => {
    if (get().restaurants.length > 0) return // Don't reload if already loaded

    try {
      set({ loading: true })
      const restaurants = await restaurantsApi.getAll()
      set({ restaurants })
    } catch (error) {
      console.error("Error loading restaurants:", error)
    } finally {
      set({ loading: false })
    }
  },
}))
