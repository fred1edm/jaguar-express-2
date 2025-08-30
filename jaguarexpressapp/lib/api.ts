// API utility functions for the delivery app

export interface Business {
  id: string
  name: string
  logo?: string
  zone: string
  deliveryFee: number
  minimumOrder: number
  isOpen: boolean
  phone?: string
  address?: string
  schedule?: {
    [key: string]: { open: string; close: string }
  }
}

export interface MenuItem {
  id: string
  name: string
  description?: string
  price: number
  category: string
  image?: string
  available: boolean
}

export interface MenuCategory {
  name: string
  items: MenuItem[]
}

export interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  notes?: string
}

export interface CustomerInfo {
  name: string
  phone: string
  address: string
}

export interface CreateOrderData {
  type: "DELIVERY"
  businessId: string
  customerInfo: CustomerInfo
  items: Array<{
    id: string
    quantity: number
    notes?: string
  }>
  paymentMethod: "EFECTIVO" | "YAPE" | "PLIN"
  paymentProof?: string
  notes?: string
}

// Mock data for demo purposes
const mockBusinesses: Business[] = [
  {
    id: "1",
    name: "Pizza Palace",
    logo: "/pizza-restaurant-logo.png",
    zone: "Centro",
    deliveryFee: 5,
    minimumOrder: 25,
    isOpen: true,
    phone: "+51 999 123 456",
    address: "Av. Principal 123, Centro",
    schedule: {
      monday: { open: "11:00", close: "23:00" },
      tuesday: { open: "11:00", close: "23:00" },
      wednesday: { open: "11:00", close: "23:00" },
      thursday: { open: "11:00", close: "23:00" },
      friday: { open: "11:00", close: "24:00" },
      saturday: { open: "11:00", close: "24:00" },
      sunday: { open: "12:00", close: "22:00" },
    },
  },
  {
    id: "2",
    name: "Burger House",
    logo: "/burger-restaurant-logo.png",
    zone: "Norte",
    deliveryFee: 4,
    minimumOrder: 20,
    isOpen: true,
    phone: "+51 999 234 567",
    address: "Jr. Los Olivos 456, Norte",
  },
  {
    id: "3",
    name: "Sushi Express",
    logo: "/sushi-restaurant-logo.png",
    zone: "Centro",
    deliveryFee: 8,
    minimumOrder: 35,
    isOpen: false,
    phone: "+51 999 345 678",
    address: "Av. Japón 789, Centro",
  },
  {
    id: "4",
    name: "Taco Loco",
    logo: "/taco-restaurant-logo.png",
    zone: "Sur",
    deliveryFee: 6,
    minimumOrder: 18,
    isOpen: true,
    phone: "+51 999 456 789",
    address: "Calle México 321, Sur",
  },
]

const mockMenuItems: { [businessId: string]: MenuItem[] } = {
  "1": [
    {
      id: "1",
      name: "Margherita Pizza",
      description: "Fresh tomatoes, mozzarella, basil",
      price: 28,
      category: "Pizzas",
      available: true,
      image: "/margherita-pizza.png",
    },
    {
      id: "2",
      name: "Pepperoni Pizza",
      description: "Pepperoni, mozzarella, tomato sauce",
      price: 32,
      category: "Pizzas",
      available: true,
      image: "/pepperoni-pizza.png",
    },
    {
      id: "3",
      name: "Caesar Salad",
      description: "Romaine lettuce, parmesan, croutons",
      price: 18,
      category: "Salads",
      available: true,
    },
    {
      id: "4",
      name: "Garlic Bread",
      description: "Fresh bread with garlic butter",
      price: 12,
      category: "Sides",
      available: true,
    },
    { id: "5", name: "Coca Cola", description: "330ml bottle", price: 5, category: "Drinks", available: true },
  ],
  "2": [
    {
      id: "6",
      name: "Classic Burger",
      description: "Beef patty, lettuce, tomato, onion",
      price: 22,
      category: "Burgers",
      available: true,
      image: "/classic-burger.png",
    },
    {
      id: "7",
      name: "Cheese Burger",
      description: "Beef patty with cheese",
      price: 25,
      category: "Burgers",
      available: true,
      image: "/classic-cheeseburger.png",
    },
    { id: "8", name: "French Fries", description: "Crispy golden fries", price: 8, category: "Sides", available: true },
    {
      id: "9",
      name: "Onion Rings",
      description: "Crispy battered onion rings",
      price: 10,
      category: "Sides",
      available: true,
    },
  ],
  "4": [
    {
      id: "10",
      name: "Beef Tacos",
      description: "3 tacos with seasoned beef",
      price: 15,
      category: "Tacos",
      available: true,
      image: "/beef-tacos.png",
    },
    {
      id: "11",
      name: "Chicken Quesadilla",
      description: "Grilled chicken with cheese",
      price: 18,
      category: "Quesadillas",
      available: true,
    },
    {
      id: "12",
      name: "Guacamole",
      description: "Fresh avocado dip with chips",
      price: 12,
      category: "Appetizers",
      available: true,
    },
  ],
}

// API functions
export async function fetchBusinesses(params?: {
  search?: string
  zone?: string
  page?: number
}): Promise<{ businesses: Business[]; total: number }> {
  await new Promise((resolve) => setTimeout(resolve, 500)) // Simulate network delay

  let filteredBusinesses = mockBusinesses

  if (params?.search) {
    const search = params.search.toLowerCase()
    filteredBusinesses = filteredBusinesses.filter((b) => b.name.toLowerCase().includes(search))
  }

  if (params?.zone) {
    filteredBusinesses = filteredBusinesses.filter((b) => b.zone === params.zone)
  }

  return {
    businesses: filteredBusinesses,
    total: filteredBusinesses.length,
  }
}

export async function fetchBusinessDetail(id: string): Promise<Business> {
  await new Promise((resolve) => setTimeout(resolve, 300))

  const business = mockBusinesses.find((b) => b.id === id)
  if (!business) throw new Error("Business not found")

  return business
}

export async function fetchMenu(businessId: string): Promise<MenuCategory[]> {
  await new Promise((resolve) => setTimeout(resolve, 400))

  const items = mockMenuItems[businessId] || []

  // Group menu items by category
  const categories: { [key: string]: MenuItem[] } = {}
  items.forEach((item: MenuItem) => {
    if (!categories[item.category]) {
      categories[item.category] = []
    }
    categories[item.category].push(item)
  })

  return Object.entries(categories).map(([name, items]) => ({
    name,
    items,
  }))
}

export async function createOrder(orderData: CreateOrderData): Promise<{ id: string; message: string }> {
  await new Promise((resolve) => setTimeout(resolve, 800))

  const orderId = `ORD-${Date.now()}`

  return {
    id: orderId,
    message: "Order created successfully",
  }
}
