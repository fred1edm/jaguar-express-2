import { create } from "zustand"
import type { CartItem } from "./api"

interface CartStore {
  items: CartItem[]
  businessId: string | null
  deliveryFee: number
  addItem: (item: Omit<CartItem, "quantity"> & { quantity?: number }, businessId: string, deliveryFee: number) => void
  removeItem: (id: string) => void
  updateQuantity: (id: string, quantity: number) => void
  updateNotes: (id: string, notes: string) => void
  clearCart: () => void
  getSubtotal: () => number
  getTotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  businessId: null,
  deliveryFee: 0,

  addItem: (item, businessId, deliveryFee) => {
    const state = get()

    // If switching restaurants, clear cart
    if (state.businessId && state.businessId !== businessId) {
      set({
        items: [{ ...item, quantity: item.quantity || 1 }],
        businessId,
        deliveryFee,
      })
      return
    }

    const existingItem = state.items.find((i) => i.id === item.id)

    if (existingItem) {
      set({
        items: state.items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + (item.quantity || 1) } : i)),
        businessId,
        deliveryFee,
      })
    } else {
      set({
        items: [...state.items, { ...item, quantity: item.quantity || 1 }],
        businessId,
        deliveryFee,
      })
    }
  },

  removeItem: (id) => {
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    }))
  },

  updateQuantity: (id, quantity) => {
    if (quantity <= 0) {
      get().removeItem(id)
      return
    }

    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, quantity } : item)),
    }))
  },

  updateNotes: (id, notes) => {
    set((state) => ({
      items: state.items.map((item) => (item.id === id ? { ...item, notes } : item)),
    }))
  },

  clearCart: () => {
    set({ items: [], businessId: null, deliveryFee: 0 })
  },

  getSubtotal: () => {
    return get().items.reduce((total, item) => total + item.price * item.quantity, 0)
  },

  getTotal: () => {
    return get().getSubtotal() + get().deliveryFee
  },

  getItemCount: () => {
    return get().items.reduce((total, item) => total + item.quantity, 0)
  },
}))
