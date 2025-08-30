"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { zonesApi } from "@/lib/api/zones"
import { formatCurrency } from "@/lib/utils/format"
import type { Restaurant, Zone } from "@/lib/types"
import { Clock, MapPin, DollarSign, Eye, Star } from "lucide-react"

const scheduleSchema = z.object({
  open: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  close: z.string().regex(/^([01]?[0-9]|2[0-3]):[0-5][0-9]$/, "Formato de hora inválido (HH:MM)"),
  enabled: z.boolean(),
})

const restaurantSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "El nombre es muy largo"),
  slug: z
    .string()
    .min(1, "El slug es requerido")
    .max(100, "El slug es muy largo")
    .regex(/^[a-z0-9-]+$/, "El slug solo puede contener letras minúsculas, números y guiones"),
  logoUrl: z.string().url("URL inválida").optional().or(z.literal("")),
  bannerUrl: z.string().url("URL inválida").optional().or(z.literal("")),
  shortDescription: z.string().max(200, "La descripción es muy larga").optional(),
  zoneId: z.string().min(1, "Debe seleccionar una zona"),
  schedule: z.object({
    lunes: scheduleSchema,
    martes: scheduleSchema,
    miércoles: scheduleSchema,
    jueves: scheduleSchema,
    viernes: scheduleSchema,
    sábado: scheduleSchema,
    domingo: scheduleSchema,
  }),
  minimumOrder: z.number().min(0, "El pedido mínimo debe ser mayor o igual a 0"),
  deliveryFee: z.number().min(0, "El costo de delivery debe ser mayor o igual a 0"),
  status: z.enum(["DRAFT", "PUBLISHED", "PAUSED"]),
  visibleInClient: z.boolean(),
  promoted: z.boolean(),
})

type RestaurantFormData = z.infer<typeof restaurantSchema>

interface RestaurantFormProps {
  restaurant?: Restaurant
  onSubmit: (data: RestaurantFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

const DAYS = [
  { key: "lunes", label: "Lunes" },
  { key: "martes", label: "Martes" },
  { key: "miércoles", label: "Miércoles" },
  { key: "jueves", label: "Jueves" },
  { key: "viernes", label: "Viernes" },
  { key: "sábado", label: "Sábado" },
  { key: "domingo", label: "Domingo" },
]

export function RestaurantForm({ restaurant, onSubmit, onCancel, isLoading = false }: RestaurantFormProps) {
  const [zones, setZones] = useState<Zone[]>([])
  const [loadingZones, setLoadingZones] = useState(true)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<RestaurantFormData>({
    resolver: zodResolver(restaurantSchema),
    defaultValues: {
      name: restaurant?.name || "",
      slug: restaurant?.slug || "",
      logoUrl: restaurant?.logoUrl || "",
      bannerUrl: restaurant?.bannerUrl || "",
      shortDescription: restaurant?.shortDescription || "",
      zoneId: restaurant?.zoneId || "",
      schedule: restaurant?.schedule || {
        lunes: { open: "09:00", close: "22:00", enabled: true },
        martes: { open: "09:00", close: "22:00", enabled: true },
        miércoles: { open: "09:00", close: "22:00", enabled: true },
        jueves: { open: "09:00", close: "22:00", enabled: true },
        viernes: { open: "09:00", close: "22:00", enabled: true },
        sábado: { open: "09:00", close: "22:00", enabled: true },
        domingo: { open: "09:00", close: "22:00", enabled: false },
      },
      minimumOrder: restaurant?.minimumOrder || 0,
      deliveryFee: restaurant?.deliveryFee || 0,
      status: restaurant?.status || "DRAFT",
      visibleInClient: restaurant?.visibleInClient || false,
      promoted: restaurant?.promoted || false,
    },
  })

  const nameValue = watch("name")
  const statusValue = watch("status")

  useEffect(() => {
    const loadZones = async () => {
      try {
        const data = await zonesApi.getAll()
        setZones(data)
      } catch (error) {
        console.error("Error loading zones:", error)
      } finally {
        setLoadingZones(false)
      }
    }
    loadZones()
  }, [])

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    if (!restaurant) {
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim()
      setValue("slug", slug)
    }
  }

  const copySchedule = (fromDay: string, toDay: string) => {
    const schedule = watch("schedule")
    const fromSchedule = schedule[fromDay as keyof typeof schedule]
    setValue(`schedule.${toDay}` as any, fromSchedule)
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PUBLISHED":
        return <Badge className="bg-green-100 text-green-800">Publicado</Badge>
      case "PAUSED":
        return <Badge className="bg-yellow-100 text-yellow-800">Pausado</Badge>
      default:
        return <Badge variant="secondary">Borrador</Badge>
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {restaurant ? "Editar Restaurante" : "Nuevo Restaurante"}
            {statusValue && getStatusBadge(statusValue)}
          </CardTitle>
          <CardDescription>
            {restaurant ? "Modifica los datos del restaurante" : "Completa los datos para crear un nuevo restaurante"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="basic">Básico</TabsTrigger>
                <TabsTrigger value="schedule">Horarios</TabsTrigger>
                <TabsTrigger value="pricing">Precios</TabsTrigger>
                <TabsTrigger value="settings">Configuración</TabsTrigger>
              </TabsList>

              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Nombre *</Label>
                    <Input
                      id="name"
                      placeholder="Ej: La Pizzería Central"
                      {...register("name")}
                      onChange={(e) => {
                        register("name").onChange(e)
                        handleNameChange(e)
                      }}
                    />
                    {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug *</Label>
                    <Input id="slug" placeholder="la-pizzeria-central" {...register("slug")} />
                    {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shortDescription">Descripción corta</Label>
                  <Textarea
                    id="shortDescription"
                    placeholder="Breve descripción del restaurante..."
                    rows={3}
                    {...register("shortDescription")}
                  />
                  {errors.shortDescription && (
                    <p className="text-sm text-destructive">{errors.shortDescription.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="zoneId">Zona *</Label>
                  <Controller
                    name="zoneId"
                    control={control}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar zona" />
                        </SelectTrigger>
                        <SelectContent>
                          {loadingZones ? (
                            <SelectItem value="" disabled>
                              Cargando zonas...
                            </SelectItem>
                          ) : (
                            zones.map((zone) => (
                              <SelectItem key={zone.id} value={zone.id}>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4" />
                                  {zone.name}
                                </div>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.zoneId && <p className="text-sm text-destructive">{errors.zoneId.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="logoUrl">URL del Logo</Label>
                    <Input id="logoUrl" placeholder="https://..." {...register("logoUrl")} />
                    {errors.logoUrl && <p className="text-sm text-destructive">{errors.logoUrl.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bannerUrl">URL del Banner</Label>
                    <Input id="bannerUrl" placeholder="https://..." {...register("bannerUrl")} />
                    {errors.bannerUrl && <p className="text-sm text-destructive">{errors.bannerUrl.message}</p>}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="schedule" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="h-4 w-4" />
                  <h3 className="text-lg font-medium">Horarios de Atención</h3>
                </div>

                <div className="space-y-4">
                  {DAYS.map((day) => (
                    <Card key={day.key}>
                      <CardContent className="pt-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="w-20">
                              <Label className="font-medium">{day.label}</Label>
                            </div>
                            <Controller
                              name={`schedule.${day.key}.enabled` as any}
                              control={control}
                              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                            />
                          </div>

                          <div className="flex items-center gap-2">
                            <Controller
                              name={`schedule.${day.key}.open` as any}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  type="time"
                                  className="w-24"
                                  {...field}
                                  disabled={!watch(`schedule.${day.key}.enabled`)}
                                />
                              )}
                            />
                            <span className="text-muted-foreground">a</span>
                            <Controller
                              name={`schedule.${day.key}.close` as any}
                              control={control}
                              render={({ field }) => (
                                <Input
                                  type="time"
                                  className="w-24"
                                  {...field}
                                  disabled={!watch(`schedule.${day.key}.enabled`)}
                                />
                              )}
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => copySchedule(day.key, "lunes")}
                              disabled={day.key === "lunes"}
                            >
                              Copiar a Lunes
                            </Button>
                          </div>
                        </div>
                        {errors.schedule?.[day.key as keyof typeof errors.schedule] && (
                          <p className="text-sm text-destructive mt-2">
                            {errors.schedule[day.key as keyof typeof errors.schedule]?.open?.message ||
                              errors.schedule[day.key as keyof typeof errors.schedule]?.close?.message}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                <div className="flex items-center gap-2 mb-4">
                  <DollarSign className="h-4 w-4" />
                  <h3 className="text-lg font-medium">Configuración de Precios</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="minimumOrder">Pedido Mínimo (S/)</Label>
                    <Input
                      id="minimumOrder"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      {...register("minimumOrder", { valueAsNumber: true })}
                    />
                    {errors.minimumOrder && <p className="text-sm text-destructive">{errors.minimumOrder.message}</p>}
                    <p className="text-xs text-muted-foreground">
                      Monto mínimo para realizar pedidos. Precio final incluye IGV.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deliveryFee">Costo de Delivery (S/)</Label>
                    <Input
                      id="deliveryFee"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      {...register("deliveryFee", { valueAsNumber: true })}
                    />
                    {errors.deliveryFee && <p className="text-sm text-destructive">{errors.deliveryFee.message}</p>}
                    <p className="text-xs text-muted-foreground">Costo fijo de delivery. Precio final incluye IGV.</p>
                  </div>
                </div>

                <Card className="bg-muted/50">
                  <CardContent className="pt-4">
                    <h4 className="font-medium mb-2">Vista Previa de Precios</h4>
                    <div className="space-y-1 text-sm">
                      <p>Pedido mínimo: {formatCurrency(watch("minimumOrder") || 0)}</p>
                      <p>Costo de delivery: {formatCurrency(watch("deliveryFee") || 0)}</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="settings" className="space-y-4">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="status">Estado de Publicación</Label>
                    <Controller
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="DRAFT">Borrador</SelectItem>
                            <SelectItem value="PUBLISHED">Publicado</SelectItem>
                            <SelectItem value="PAUSED">Pausado</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <p className="text-xs text-muted-foreground">
                      Solo los restaurantes "Publicados" aparecen en la app del cliente
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4" />
                        <Label htmlFor="visibleInClient">Visible en la App del Cliente</Label>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Controla si el restaurante aparece en los listados del cliente
                      </p>
                    </div>
                    <Controller
                      name="visibleInClient"
                      control={control}
                      render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4" />
                        <Label htmlFor="promoted">Restaurante Promocionado</Label>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Los restaurantes promocionados aparecen con prioridad en los listados
                      </p>
                    </div>
                    <Controller
                      name="promoted"
                      control={control}
                      render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex gap-2 pt-4 border-t">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Guardando..." : restaurant ? "Actualizar" : "Crear"}
              </Button>
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
