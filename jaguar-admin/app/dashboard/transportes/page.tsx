"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useToast } from "@/hooks/use-toast"
import { transportationApi } from "@/lib/api/transportation"
import { Truck, Settings, Clock, Shield, Eye, EyeOff, CheckCircle, XCircle, AlertTriangle, Info } from "lucide-react"

const DAYS = [
  { key: "0", name: "Domingo" },
  { key: "1", name: "Lunes" },
  { key: "2", name: "Martes" },
  { key: "3", name: "Miércoles" },
  { key: "4", name: "Jueves" },
  { key: "5", name: "Viernes" },
  { key: "6", name: "Sábado" },
]

export default function TransportesPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState("overview")

  const { data: service, isLoading } = useQuery({
    queryKey: ["transport-service"],
    queryFn: transportationApi.getService,
  })

  const { data: vehicleTypes } = useQuery({
    queryKey: ["vehicle-types"],
    queryFn: transportationApi.getVehicleTypes,
  })

  const updateServiceMutation = useMutation({
    mutationFn: transportationApi.updateService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transport-service"] })
      toast({
        title: "Configuración actualizada",
        description: "Los cambios se han guardado correctamente.",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar la configuración.",
        variant: "destructive",
      })
    },
  })

  const handleServiceToggle = (enabled: boolean) => {
    updateServiceMutation.mutate({ enabled })
  }

  const handleVisibilityToggle = (visibleInClient: boolean) => {
    updateServiceMutation.mutate({ visibleInClient })
  }

  const handleStatusChange = (status: "DRAFT" | "PUBLISHED" | "PAUSED") => {
    updateServiceMutation.mutate({ status })
  }

  const handleScheduleChange = (day: string, field: string, value: string | boolean) => {
    if (!service) return

    const newSchedule = {
      ...service.schedule,
      [day]: {
        ...service.schedule[day],
        [field]: value,
      },
    }
    updateServiceMutation.mutate({ schedule: newSchedule })
  }

  const handlePolicyChange = (field: string, value: any) => {
    if (!service) return

    const newPolicies = {
      ...service.policies,
      [field]: value,
    }
    updateServiceMutation.mutate({ policies: newPolicies })
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted animate-pulse rounded" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="space-y-2">
                <div className="h-4 bg-muted animate-pulse rounded" />
                <div className="h-8 bg-muted animate-pulse rounded" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (!service) return null

  const enabledVehicles = vehicleTypes?.filter((v) => v.enabled).length || 0
  const hasSchedule = Object.values(service.schedule).some((day) => day.enabled)
  const canPublish = enabledVehicles > 0 && hasSchedule

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Servicio de Transporte</h1>
          <p className="text-muted-foreground">Configura y gestiona el servicio de transporte y mudanzas</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge variant={service.enabled ? "default" : "secondary"}>{service.enabled ? "Activo" : "Inactivo"}</Badge>
          <Badge
            variant={service.status === "PUBLISHED" ? "default" : service.status === "PAUSED" ? "secondary" : "outline"}
          >
            {service.status === "PUBLISHED" ? "Publicado" : service.status === "PAUSED" ? "Pausado" : "Borrador"}
          </Badge>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estado del Servicio</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Switch
                checked={service.enabled}
                onCheckedChange={handleServiceToggle}
                disabled={updateServiceMutation.isPending}
              />
              <span className="text-sm">{service.enabled ? "Habilitado" : "Deshabilitado"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Visibilidad</CardTitle>
            {service.visibleInClient ? (
              <Eye className="h-4 w-4 text-muted-foreground" />
            ) : (
              <EyeOff className="h-4 w-4 text-muted-foreground" />
            )}
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Switch
                checked={service.visibleInClient}
                onCheckedChange={handleVisibilityToggle}
                disabled={updateServiceMutation.isPending}
              />
              <span className="text-sm">{service.visibleInClient ? "Visible" : "Oculto"}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vehículos Activos</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{enabledVehicles}</div>
            <p className="text-xs text-muted-foreground">de {vehicleTypes?.length || 0} tipos configurados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Modo de Tarifas</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{service.pricingMode === "ZONES" ? "Zonas" : "Por Km"}</div>
            <p className="text-xs text-muted-foreground">Método de cálculo de precios</p>
          </CardContent>
        </Card>
      </div>

      {/* Validation Alerts */}
      {!canPublish && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            Para publicar el servicio necesitas: {!hasSchedule && "configurar horarios"}
            {!hasSchedule && enabledVehicles === 0 && ", "}
            {enabledVehicles === 0 && "al menos un tipo de vehículo activo"}.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Resumen</TabsTrigger>
          <TabsTrigger value="schedule">Horarios</TabsTrigger>
          <TabsTrigger value="policies">Políticas</TabsTrigger>
          <TabsTrigger value="publication">Publicación</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Descripción Pública</CardTitle>
              <CardDescription>Texto que verán los clientes en la aplicación</CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                value={service.publicDescription || ""}
                onChange={(e) => updateServiceMutation.mutate({ publicDescription: e.target.value })}
                placeholder="Describe el servicio de transporte..."
                className="min-h-[100px]"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Acciones Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Button variant="outline" asChild>
                  <a href="/dashboard/transportes/vehiculos">Gestionar Vehículos</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/dashboard/transportes/tarifas">Configurar Tarifas</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/dashboard/transportes/solicitudes">Ver Solicitudes</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/dashboard/transportes/metricas">Ver Métricas</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Horarios de Atención
              </CardTitle>
              <CardDescription>
                Configura los horarios en los que el servicio estará disponible (Zona horaria: America/Lima)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {DAYS.map((day) => {
                  const daySchedule = service.schedule[day.key]
                  return (
                    <div key={day.key} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="w-24">
                        <Label className="font-medium">{day.name}</Label>
                      </div>
                      <Switch
                        checked={daySchedule.enabled}
                        onCheckedChange={(enabled) => handleScheduleChange(day.key, "enabled", enabled)}
                      />
                      {daySchedule.enabled && (
                        <>
                          <div className="flex items-center gap-2">
                            <Label className="text-sm">Abre:</Label>
                            <Input
                              type="time"
                              value={daySchedule.open}
                              onChange={(e) => handleScheduleChange(day.key, "open", e.target.value)}
                              className="w-32"
                            />
                          </div>
                          <div className="flex items-center gap-2">
                            <Label className="text-sm">Cierra:</Label>
                            <Input
                              type="time"
                              value={daySchedule.close}
                              onChange={(e) => handleScheduleChange(day.key, "close", e.target.value)}
                              className="w-32"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Políticas del Servicio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="freeWaitMinutes">Minutos de espera gratuitos</Label>
                <Input
                  id="freeWaitMinutes"
                  type="number"
                  min="0"
                  max="30"
                  value={service.policies.freeWaitMinutes}
                  onChange={(e) => handlePolicyChange("freeWaitMinutes", Number.parseInt(e.target.value))}
                  className="w-32 mt-2"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Tiempo que el repartidor esperará sin costo adicional
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="requirePickupPhotos"
                  checked={service.policies.requirePickupPhotos}
                  onCheckedChange={(checked) => handlePolicyChange("requirePickupPhotos", checked)}
                />
                <Label htmlFor="requirePickupPhotos">Requerir fotos en recogida</Label>
              </div>

              <div>
                <Label htmlFor="maxVolumeNote">Nota sobre volumen máximo</Label>
                <Textarea
                  id="maxVolumeNote"
                  value={service.policies.maxVolumeNote || ""}
                  onChange={(e) => handlePolicyChange("maxVolumeNote", e.target.value)}
                  placeholder="Ej: Máximo 2m³ por viaje..."
                  className="mt-2"
                />
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Nota operativa:</strong> El repartidor que primero acepta la solicitud toma el servicio. El
                  admin no asigna manualmente.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="publication" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Estado de Publicación</CardTitle>
              <CardDescription>Controla cómo se muestra el servicio a los clientes</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Estado del servicio</Label>
                <Select
                  value={service.status}
                  onValueChange={(value: "DRAFT" | "PUBLISHED" | "PAUSED") => handleStatusChange(value)}
                >
                  <SelectTrigger className="w-48 mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DRAFT">Borrador</SelectItem>
                    <SelectItem value="PUBLISHED" disabled={!canPublish}>
                      Publicado {!canPublish && "(Requiere configuración)"}
                    </SelectItem>
                    <SelectItem value="PAUSED">Pausado</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Validaciones para publicar:</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    {enabledVehicles > 0 ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-sm">
                      Al menos un tipo de vehículo activo ({enabledVehicles} configurados)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {hasSchedule ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600" />
                    )}
                    <span className="text-sm">Horario configurado con al menos un día activo</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
