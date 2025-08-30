export interface User {
  id: string
  email: string
  name: string
  role: "SUPER_ADMIN" | "OWNER_NEGOCIO" | "STAFF_NEGOCIO" // Prepared for future roles
  createdAt: string
  updatedAt: string
}

export interface Zone {
  id: string
  name: string
  slug: string
  order: number
  createdAt: string
  updatedAt: string
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  logoUrl?: string
  bannerUrl?: string
  shortDescription?: string
  zoneId: string
  zone?: Zone
  schedule: {
    [key: string]: {
      open: string // "HH:mm"
      close: string // "HH:mm"
      enabled: boolean
    }
  }
  minimumOrder: number // S/ final price
  deliveryFee: number // S/ final price
  status: "DRAFT" | "PUBLISHED" | "PAUSED"
  visibleInClient: boolean
  promoted: boolean
  createdAt: string
  updatedAt: string
}

export interface Product {
  id: string
  businessId: string
  name: string
  category: string
  price: number // S/ final price with 2 decimals
  description?: string
  image?: string
  preparationTime?: number // minutes
  status?: "DRAFT" | "PUBLISHED" | "PAUSED" // Optional for future
  promoted: boolean
  createdAt: string
  updatedAt: string
}

export interface Promotion {
  id: string
  name: string
  scope: "RESTAURANT" | "PRODUCT"
  targetId: string // restaurantId or productId
  type: "PERCENTAGE" | "FIXED_AMOUNT" | "PROMOTIONAL_PRICE"
  value: number
  startAt: string
  endAt: string
  status: "DRAFT" | "PUBLISHED" | "PAUSED"
  createdAt: string
  updatedAt: string
}

export interface AppConfig {
  brandName: string
  logoUrl?: string
  primaryColor: string
  secondaryColor: string
  currency: "PEN" // Fixed to Peruvian Sol
  defaultListOpenNow: boolean
}

export interface ServicioTransporte {
  id: string
  enabled: boolean
  publicDescription?: string
  schedule: {
    [key: string]: {
      open: string // "HH:mm"
      close: string // "HH:mm"
      enabled: boolean
    }
  }
  pricingMode: "ZONES" | "PER_KM"
  policies: {
    freeWaitMinutes: number
    requirePickupPhotos: boolean
    maxVolumeNote?: string
  }
  status: "DRAFT" | "PUBLISHED" | "PAUSED"
  visibleInClient: boolean
  createdAt: string
  updatedAt: string
}

export interface TipoVehiculo {
  id: string
  name: string
  capacityLabel?: string
  imageUrl?: string
  enabled: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export interface TarifaZona {
  id: string
  originZoneId: string
  destinationZoneId: string
  vehicleTypeId: string
  baseFee: number // S/
  surcharges?: {
    stairs?: number // S/
    bulky?: number // S/
    urgent?: number // S/
  }
  createdAt: string
  updatedAt: string
}

export interface TarifaKm {
  id: string
  vehicleTypeId: string
  baseFee: number // S/
  perKm: number // S/
  minimumFee: number // S/
  surcharges?: {
    stairs?: number // S/
    bulky?: number // S/
    urgent?: number // S/
  }
  createdAt: string
  updatedAt: string
}

export interface SolicitudTransporte {
  id: string
  createdAt: string
  status: "PENDIENTE" | "ASIGNADO" | "EN_RECOJO" | "EN_TRASLADO" | "ENTREGADO" | "CANCELADO"
  vehicleTypeId: string
  vehicleType?: TipoVehiculo
  originText: string
  destinationText: string
  zoneText: string
  customerInfo: {
    name: string
    phone: string
    email?: string
  }
  priceEstimate?: number // S/
  acceptedByDeliveryId?: string
  cancelReason?: "CLIENT_REQUEST_EARLY" | "ADDRESS_ISSUE" | "DUPLICATE" | "OPERATOR_UNABLE" | "OTHER"
  canceledBy?: string
  canceledAt?: string
  cancelComment?: string
  updatedAt: string
}
