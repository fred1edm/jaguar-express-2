import { z } from "zod"

export const systemConfigSchema = z.object({
  siteName: z.string().min(1, "El nombre del sitio es requerido"),
  siteDescription: z.string().min(1, "La descripción es requerida"),
  contactEmail: z.string().email("Email inválido"),
  supportPhone: z.string().min(1, "El teléfono es requerido"),
  defaultCurrency: z.string().default("PEN"),
  timezone: z.string().default("America/Lima"),
  language: z.string().default("es-PE"),
  maintenanceMode: z.boolean().default(false),
  allowRegistrations: z.boolean().default(false),
  maxRestaurantsPerZone: z.number().min(1).default(50),
  maxProductsPerRestaurant: z.number().min(1).default(500),
  defaultDeliveryFee: z.number().min(0).default(5),
  minOrderAmount: z.number().min(0).default(20),
})

export const notificationConfigSchema = z.object({
  emailNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(false),
  pushNotifications: z.boolean().default(true),
  newRestaurantAlert: z.boolean().default(true),
  newProductAlert: z.boolean().default(false),
  promotionExpiryAlert: z.boolean().default(true),
  systemMaintenanceAlert: z.boolean().default(true),
})

export const securityConfigSchema = z.object({
  sessionTimeout: z.number().min(15).max(480).default(120), // minutes
  maxLoginAttempts: z.number().min(3).max(10).default(5),
  passwordMinLength: z.number().min(6).max(20).default(8),
  requireTwoFactor: z.boolean().default(false),
  allowApiAccess: z.boolean().default(true),
  ipWhitelist: z.string().optional(),
  auditLogging: z.boolean().default(true),
})

export type SystemConfig = z.infer<typeof systemConfigSchema>
export type NotificationConfig = z.infer<typeof notificationConfigSchema>
export type SecurityConfig = z.infer<typeof securityConfigSchema>

export interface Configuration {
  system: SystemConfig
  notifications: NotificationConfig
  security: SecurityConfig
  lastUpdated: Date
  updatedBy: string
}

// Mock configuration data
const mockConfiguration: Configuration = {
  system: {
    siteName: "Admin Restaurantes",
    siteDescription: "Sistema de administración para restaurantes y delivery",
    contactEmail: "admin@restaurantes.com",
    supportPhone: "+51 999 888 777",
    defaultCurrency: "PEN",
    timezone: "America/Lima",
    language: "es-PE",
    maintenanceMode: false,
    allowRegistrations: false,
    maxRestaurantsPerZone: 50,
    maxProductsPerRestaurant: 500,
    defaultDeliveryFee: 5,
    minOrderAmount: 20,
  },
  notifications: {
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    newRestaurantAlert: true,
    newProductAlert: false,
    promotionExpiryAlert: true,
    systemMaintenanceAlert: true,
  },
  security: {
    sessionTimeout: 120,
    maxLoginAttempts: 5,
    passwordMinLength: 8,
    requireTwoFactor: false,
    allowApiAccess: true,
    ipWhitelist: "",
    auditLogging: true,
  },
  lastUpdated: new Date(),
  updatedBy: "SuperAdmin",
}

export const configurationApi = {
  get: async (): Promise<Configuration> => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    return mockConfiguration
  },

  updateSystem: async (data: SystemConfig): Promise<Configuration> => {
    await new Promise((resolve) => setTimeout(resolve, 800))

    mockConfiguration.system = data
    mockConfiguration.lastUpdated = new Date()
    mockConfiguration.updatedBy = "SuperAdmin"

    return mockConfiguration
  },

  updateNotifications: async (data: NotificationConfig): Promise<Configuration> => {
    await new Promise((resolve) => setTimeout(resolve, 600))

    mockConfiguration.notifications = data
    mockConfiguration.lastUpdated = new Date()
    mockConfiguration.updatedBy = "SuperAdmin"

    return mockConfiguration
  },

  updateSecurity: async (data: SecurityConfig): Promise<Configuration> => {
    await new Promise((resolve) => setTimeout(resolve, 700))

    mockConfiguration.security = data
    mockConfiguration.lastUpdated = new Date()
    mockConfiguration.updatedBy = "SuperAdmin"

    return mockConfiguration
  },

  exportData: async (): Promise<{ url: string; filename: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // Mock export functionality
    return {
      url: "/api/export/data.json",
      filename: `backup-${new Date().toISOString().split("T")[0]}.json`,
    }
  },

  importData: async (file: File): Promise<{ success: boolean; message: string }> => {
    await new Promise((resolve) => setTimeout(resolve, 3000))

    // Mock import functionality
    return {
      success: true,
      message: "Datos importados correctamente",
    }
  },
}
