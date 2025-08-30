"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  MapPin,
  Store,
  Package,
  Tag,
  Plus,
  Clock,
  Activity,
  Target,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

import { zonesApi } from "@/lib/api/zones"
import { restaurantsApi } from "@/lib/api/restaurants"
import { productsApi } from "@/lib/api/products"
import { promotionsApi } from "@/lib/api/promotions"
import { formatCurrency } from "@/lib/utils/format"

interface DashboardStats {
  zones: {
    total: number
    active: number
  }
  restaurants: {
    total: number
    published: number
    draft: number
    paused: number
    openNow: number
  }
  products: {
    total: number
    published: number
    promoted: number
    averagePrice: number
  }
  promotions: {
    total: number
    active: number
    expired: number
    totalUsage: number
  }
}

interface RecentActivity {
  id: string
  type: "restaurant" | "product" | "promotion" | "zone"
  action: "created" | "updated" | "published" | "paused"
  title: string
  description: string
  timestamp: Date
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoading(true)

      // Load all data in parallel
      const [zones, restaurants, products, promotions] = await Promise.all([
        zonesApi.getAll(),
        restaurantsApi.getAll(),
        productsApi.getAll(),
        promotionsApi.getAll(),
      ])

      // Calculate stats
      const now = new Date()

      const dashboardStats: DashboardStats = {
        zones: {
          total: zones.length,
          active: zones.length, // All zones are considered active
        },
        restaurants: {
          total: restaurants.length,
          published: restaurants.filter((r) => r.status === "PUBLISHED").length,
          draft: restaurants.filter((r) => r.status === "DRAFT").length,
          paused: restaurants.filter((r) => r.status === "PAUSED").length,
          openNow: restaurants.filter((r) => {
            if (r.status !== "PUBLISHED") return false
            const today = now.getDay()
            const currentTime = now.getHours() * 60 + now.getMinutes()
            const schedule = r.schedule[today]
            if (!schedule.enabled) return false
            const openTime =
              Number.parseInt(schedule.openTime.split(":")[0]) * 60 + Number.parseInt(schedule.openTime.split(":")[1])
            const closeTime =
              Number.parseInt(schedule.closeTime.split(":")[0]) * 60 + Number.parseInt(schedule.closeTime.split(":")[1])
            return currentTime >= openTime && currentTime <= closeTime
          }).length,
        },
        products: {
          total: products.length,
          published: products.filter((p) => p.status === "PUBLISHED").length,
          promoted: products.filter((p) => p.promoted).length,
          averagePrice: products.length > 0 ? products.reduce((sum, p) => sum + p.price, 0) / products.length : 0,
        },
        promotions: {
          total: promotions.length,
          active: promotions.filter((p) => {
            return p.isActive && p.validFrom <= now && p.validTo >= now
          }).length,
          expired: promotions.filter((p) => p.validTo < now).length,
          totalUsage: promotions.reduce((sum, p) => sum + p.usedCount, 0),
        },
      }

      setStats(dashboardStats)

      // Generate recent activity (mock data based on real items)
      const activities: RecentActivity[] = [
        ...restaurants.slice(0, 2).map((r) => ({
          id: r.id,
          type: "restaurant" as const,
          action: r.status === "PUBLISHED" ? ("published" as const) : ("created" as const),
          title: r.name,
          description: `Restaurante ${r.status === "PUBLISHED" ? "publicado" : "creado"} en ${r.zoneName}`,
          timestamp: r.updatedAt,
        })),
        ...products.slice(0, 2).map((p) => ({
          id: p.id,
          type: "product" as const,
          action: "created" as const,
          title: p.name,
          description: `Producto agregado - ${formatCurrency(p.price)}`,
          timestamp: p.updatedAt,
        })),
        ...promotions.slice(0, 2).map((p) => ({
          id: p.id,
          type: "promotion" as const,
          action: p.isActive ? ("published" as const) : ("paused" as const),
          title: p.name,
          description: `Promoción ${p.isActive ? "activada" : "pausada"} - ${p.businessName}`,
          timestamp: p.updatedAt,
        })),
      ]
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, 6)

      setRecentActivity(activities)
    } catch (error) {
      console.error("Error loading dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const getActivityIcon = (type: string, action: string) => {
    switch (type) {
      case "restaurant":
        return <Store className="h-4 w-4" />
      case "product":
        return <Package className="h-4 w-4" />
      case "promotion":
        return <Tag className="h-4 w-4" />
      case "zone":
        return <MapPin className="h-4 w-4" />
      default:
        return <Activity className="h-4 w-4" />
    }
  }

  const getActivityColor = (action: string) => {
    switch (action) {
      case "created":
        return "text-blue-600"
      case "published":
        return "text-green-600"
      case "updated":
        return "text-orange-600"
      case "paused":
        return "text-gray-600"
      default:
        return "text-muted-foreground"
    }
  }

  if (loading || !stats) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Cargando métricas del sistema...</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">Resumen general del sistema de administración</p>
        </div>
        <div className="flex gap-2">
          <Button asChild size="sm">
            <Link href="/dashboard/restaurantes">
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Restaurante
            </Link>
          </Button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Zonas</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.zones.total}</div>
            <p className="text-xs text-muted-foreground">{stats.zones.active} zonas activas</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Restaurantes</CardTitle>
            <Store className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.restaurants.total}</div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle className="h-3 w-3 text-green-600" />
                {stats.restaurants.openNow} abiertos
              </span>
              <span>•</span>
              <span>{stats.restaurants.published} publicados</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Productos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.products.total}</div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>{stats.products.promoted} promocionados</span>
              <span>•</span>
              <span>Promedio: {formatCurrency(stats.products.averagePrice)}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Promociones</CardTitle>
            <Tag className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.promotions.total}</div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Target className="h-3 w-3 text-green-600" />
                {stats.promotions.active} activas
              </span>
              <span>•</span>
              <span>{stats.promotions.totalUsage} usos</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Stats Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Restaurant Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Store className="h-4 w-4" />
              Estado de Restaurantes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-green-600" />
                  Publicados
                </span>
                <span className="font-medium">{stats.restaurants.published}</span>
              </div>
              <Progress value={(stats.restaurants.published / stats.restaurants.total) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <AlertCircle className="h-3 w-3 text-orange-600" />
                  Borradores
                </span>
                <span className="font-medium">{stats.restaurants.draft}</span>
              </div>
              <Progress value={(stats.restaurants.draft / stats.restaurants.total) * 100} className="h-2" />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <XCircle className="h-3 w-3 text-red-600" />
                  Pausados
                </span>
                <span className="font-medium">{stats.restaurants.paused}</span>
              </div>
              <Progress value={(stats.restaurants.paused / stats.restaurants.total) * 100} className="h-2" />
            </div>
          </CardContent>
        </Card>

        {/* Promotions Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Resumen de Promociones
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.promotions.active}</div>
                <div className="text-xs text-muted-foreground">Activas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{stats.promotions.expired}</div>
                <div className="text-xs text-muted-foreground">Expiradas</div>
              </div>
            </div>

            <div className="pt-2 border-t">
              <div className="flex items-center justify-between text-sm">
                <span>Total de usos</span>
                <span className="font-bold text-blue-600">{stats.promotions.totalUsage}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Acciones Rápidas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/dashboard/zonas">
                <MapPin className="mr-2 h-4 w-4" />
                Gestionar Zonas
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/dashboard/restaurantes">
                <Store className="mr-2 h-4 w-4" />
                Agregar Restaurante
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/dashboard/productos">
                <Package className="mr-2 h-4 w-4" />
                Gestionar Productos
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start bg-transparent">
              <Link href="/dashboard/promociones">
                <Tag className="mr-2 h-4 w-4" />
                Crear Promoción
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Actividad Reciente
          </CardTitle>
          <CardDescription>Últimas actualizaciones en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {recentActivity.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No hay actividad reciente</div>
          ) : (
            <div className="space-y-4">
              {recentActivity.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
                  <div className={`p-2 rounded-full bg-muted ${getActivityColor(activity.action)}`}>
                    {getActivityIcon(activity.type, activity.action)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{activity.title}</p>
                      <Badge variant="outline" className="text-xs">
                        {activity.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{activity.description}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      {format(activity.timestamp, "dd MMM 'a las' HH:mm", { locale: es })}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Welcome Card for New Users */}
      {stats.restaurants.total === 0 && (
        <Card className="border-dashed">
          <CardHeader>
            <CardTitle>¡Bienvenido al Panel de Administración!</CardTitle>
            <CardDescription>Comienza configurando tu sistema de delivery paso a paso.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid gap-3">
                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-100 text-blue-600 text-sm font-medium">
                    1
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Configura las zonas de delivery</p>
                    <p className="text-sm text-muted-foreground">Define las áreas donde realizarás entregas</p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/dashboard/zonas">Configurar</Link>
                  </Button>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-green-600 text-sm font-medium">
                    2
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Agrega restaurantes</p>
                    <p className="text-sm text-muted-foreground">Registra los restaurantes y asígnalos a sus zonas</p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/dashboard/restaurantes">Agregar</Link>
                  </Button>
                </div>

                <div className="flex items-center gap-3 p-3 rounded-lg border">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-orange-100 text-orange-600 text-sm font-medium">
                    3
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Carga productos y promociones</p>
                    <p className="text-sm text-muted-foreground">
                      Completa el catálogo con productos y ofertas especiales
                    </p>
                  </div>
                  <Button asChild size="sm" variant="outline">
                    <Link href="/dashboard/productos">Comenzar</Link>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
