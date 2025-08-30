"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  Settings,
  Bell,
  Shield,
  Download,
  Upload,
  Save,
  RefreshCw,
  AlertTriangle,
  Info,
  Globe,
  Mail,
  Phone,
  Users,
  Database,
} from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import {
  configurationApi,
  systemConfigSchema,
  notificationConfigSchema,
  securityConfigSchema,
  type Configuration,
  type SystemConfig,
  type NotificationConfig,
  type SecurityConfig,
} from "@/lib/api/configuration"

export default function ConfigurationPage() {
  const [config, setConfig] = useState<Configuration | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [importing, setImporting] = useState(false)

  const { toast } = useToast()

  // Forms for each configuration section
  const systemForm = useForm<SystemConfig>({
    resolver: zodResolver(systemConfigSchema),
  })

  const notificationForm = useForm<NotificationConfig>({
    resolver: zodResolver(notificationConfigSchema),
  })

  const securityForm = useForm<SecurityConfig>({
    resolver: zodResolver(securityConfigSchema),
  })

  useEffect(() => {
    loadConfiguration()
  }, [])

  const loadConfiguration = async () => {
    try {
      setLoading(true)
      const data = await configurationApi.get()
      setConfig(data)

      // Reset forms with loaded data
      systemForm.reset(data.system)
      notificationForm.reset(data.notifications)
      securityForm.reset(data.security)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cargar la configuración",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleSystemSave = async (data: SystemConfig) => {
    try {
      setSaving("system")
      const updatedConfig = await configurationApi.updateSystem(data)
      setConfig(updatedConfig)
      toast({
        title: "Éxito",
        description: "Configuración del sistema actualizada",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la configuración",
        variant: "destructive",
      })
    } finally {
      setSaving(null)
    }
  }

  const handleNotificationSave = async (data: NotificationConfig) => {
    try {
      setSaving("notifications")
      const updatedConfig = await configurationApi.updateNotifications(data)
      setConfig(updatedConfig)
      toast({
        title: "Éxito",
        description: "Configuración de notificaciones actualizada",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar las notificaciones",
        variant: "destructive",
      })
    } finally {
      setSaving(null)
    }
  }

  const handleSecuritySave = async (data: SecurityConfig) => {
    try {
      setSaving("security")
      const updatedConfig = await configurationApi.updateSecurity(data)
      setConfig(updatedConfig)
      toast({
        title: "Éxito",
        description: "Configuración de seguridad actualizada",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la seguridad",
        variant: "destructive",
      })
    } finally {
      setSaving(null)
    }
  }

  const handleExport = async () => {
    try {
      setExporting(true)
      const result = await configurationApi.exportData()

      // Create download link
      const link = document.createElement("a")
      link.href = result.url
      link.download = result.filename
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast({
        title: "Éxito",
        description: "Datos exportados correctamente",
      })
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron exportar los datos",
        variant: "destructive",
      })
    } finally {
      setExporting(false)
    }
  }

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    try {
      setImporting(true)
      const result = await configurationApi.importData(file)

      if (result.success) {
        toast({
          title: "Éxito",
          description: result.message,
        })
        loadConfiguration() // Reload configuration
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron importar los datos",
        variant: "destructive",
      })
    } finally {
      setImporting(false)
      // Reset file input
      event.target.value = ""
    }
  }

  if (loading || !config) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Configuración</h1>
          <p className="text-muted-foreground">Cargando configuración del sistema...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Configuración</h1>
          <p className="text-muted-foreground">Gestiona la configuración general del sistema</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            Última actualización: {format(config.lastUpdated, "dd/MM/yyyy 'a las' HH:mm", { locale: es })}
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="system" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="system" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Sistema
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notificaciones
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Seguridad
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Datos
          </TabsTrigger>
        </TabsList>

        {/* System Configuration */}
        <TabsContent value="system">
          <form onSubmit={systemForm.handleSubmit(handleSystemSave)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Información General
                </CardTitle>
                <CardDescription>Configuración básica del sistema y información de contacto</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="siteName">Nombre del sitio *</Label>
                    <Input id="siteName" {...systemForm.register("siteName")} placeholder="Admin Restaurantes" />
                    {systemForm.formState.errors.siteName && (
                      <p className="text-sm text-red-600">{systemForm.formState.errors.siteName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Email de contacto *</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      {...systemForm.register("contactEmail")}
                      placeholder="admin@restaurantes.com"
                    />
                    {systemForm.formState.errors.contactEmail && (
                      <p className="text-sm text-red-600">{systemForm.formState.errors.contactEmail.message}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="siteDescription">Descripción *</Label>
                  <Textarea
                    id="siteDescription"
                    {...systemForm.register("siteDescription")}
                    placeholder="Sistema de administración para restaurantes y delivery"
                    rows={3}
                  />
                  {systemForm.formState.errors.siteDescription && (
                    <p className="text-sm text-red-600">{systemForm.formState.errors.siteDescription.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supportPhone">Teléfono de soporte *</Label>
                    <Input id="supportPhone" {...systemForm.register("supportPhone")} placeholder="+51 999 888 777" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="defaultCurrency">Moneda</Label>
                    <Select
                      value={systemForm.watch("defaultCurrency")}
                      onValueChange={(value) => systemForm.setValue("defaultCurrency", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PEN">Soles Peruanos (S/)</SelectItem>
                        <SelectItem value="USD">Dólares (USD)</SelectItem>
                        <SelectItem value="EUR">Euros (EUR)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timezone">Zona horaria</Label>
                    <Select
                      value={systemForm.watch("timezone")}
                      onValueChange={(value) => systemForm.setValue("timezone", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="America/Lima">Lima (UTC-5)</SelectItem>
                        <SelectItem value="America/Bogota">Bogotá (UTC-5)</SelectItem>
                        <SelectItem value="America/Mexico_City">Ciudad de México (UTC-6)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Límites del Sistema
                </CardTitle>
                <CardDescription>Configuración de límites y valores por defecto</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="maxRestaurantsPerZone">Máx. restaurantes por zona</Label>
                    <Input
                      id="maxRestaurantsPerZone"
                      type="number"
                      min="1"
                      {...systemForm.register("maxRestaurantsPerZone", { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxProductsPerRestaurant">Máx. productos por restaurante</Label>
                    <Input
                      id="maxProductsPerRestaurant"
                      type="number"
                      min="1"
                      {...systemForm.register("maxProductsPerRestaurant", { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="defaultDeliveryFee">Tarifa de delivery por defecto (S/)</Label>
                    <Input
                      id="defaultDeliveryFee"
                      type="number"
                      step="0.01"
                      min="0"
                      {...systemForm.register("defaultDeliveryFee", { valueAsNumber: true })}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="minOrderAmount">Pedido mínimo por defecto (S/)</Label>
                    <Input
                      id="minOrderAmount"
                      type="number"
                      step="0.01"
                      min="0"
                      {...systemForm.register("minOrderAmount", { valueAsNumber: true })}
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Modo de mantenimiento</Label>
                      <p className="text-sm text-muted-foreground">Activa para realizar mantenimiento del sistema</p>
                    </div>
                    <Switch
                      checked={systemForm.watch("maintenanceMode")}
                      onCheckedChange={(checked) => systemForm.setValue("maintenanceMode", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Permitir registros</Label>
                      <p className="text-sm text-muted-foreground">Permite que nuevos usuarios se registren</p>
                    </div>
                    <Switch
                      checked={systemForm.watch("allowRegistrations")}
                      onCheckedChange={(checked) => systemForm.setValue("allowRegistrations", checked)}
                    />
                  </div>
                </div>

                {systemForm.watch("maintenanceMode") && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      El modo de mantenimiento está activado. Los usuarios no podrán acceder al sistema.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving === "system"} className="min-w-32">
                {saving === "system" ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar cambios
                  </>
                )}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Notifications Configuration */}
        <TabsContent value="notifications">
          <form onSubmit={notificationForm.handleSubmit(handleNotificationSave)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Configuración de Notificaciones
                </CardTitle>
                <CardDescription>Configura qué notificaciones recibir y por qué canales</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Canales de notificación</h4>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Notificaciones por email
                        </Label>
                        <p className="text-sm text-muted-foreground">Recibir notificaciones en tu correo electrónico</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("emailNotifications")}
                        onCheckedChange={(checked) => notificationForm.setValue("emailNotifications", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          Notificaciones por SMS
                        </Label>
                        <p className="text-sm text-muted-foreground">Recibir notificaciones por mensaje de texto</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("smsNotifications")}
                        onCheckedChange={(checked) => notificationForm.setValue("smsNotifications", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Notificaciones push</Label>
                        <p className="text-sm text-muted-foreground">Recibir notificaciones en el navegador</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("pushNotifications")}
                        onCheckedChange={(checked) => notificationForm.setValue("pushNotifications", checked)}
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Tipos de notificación</h4>

                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Nuevo restaurante</Label>
                        <p className="text-sm text-muted-foreground">Cuando se registra un nuevo restaurante</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("newRestaurantAlert")}
                        onCheckedChange={(checked) => notificationForm.setValue("newRestaurantAlert", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Nuevo producto</Label>
                        <p className="text-sm text-muted-foreground">Cuando se agrega un nuevo producto</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("newProductAlert")}
                        onCheckedChange={(checked) => notificationForm.setValue("newProductAlert", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Promociones por expirar</Label>
                        <p className="text-sm text-muted-foreground">Cuando una promoción está por expirar</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("promotionExpiryAlert")}
                        onCheckedChange={(checked) => notificationForm.setValue("promotionExpiryAlert", checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label>Mantenimiento del sistema</Label>
                        <p className="text-sm text-muted-foreground">Alertas sobre mantenimiento programado</p>
                      </div>
                      <Switch
                        checked={notificationForm.watch("systemMaintenanceAlert")}
                        onCheckedChange={(checked) => notificationForm.setValue("systemMaintenanceAlert", checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving === "notifications"} className="min-w-32">
                {saving === "notifications" ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar cambios
                  </>
                )}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Security Configuration */}
        <TabsContent value="security">
          <form onSubmit={securityForm.handleSubmit(handleSecuritySave)} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Configuración de Seguridad
                </CardTitle>
                <CardDescription>Configuración de seguridad y acceso al sistema</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sessionTimeout">Tiempo de sesión (minutos)</Label>
                    <Input
                      id="sessionTimeout"
                      type="number"
                      min="15"
                      max="480"
                      {...securityForm.register("sessionTimeout", { valueAsNumber: true })}
                    />
                    <p className="text-xs text-muted-foreground">Entre 15 y 480 minutos</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="maxLoginAttempts">Máx. intentos de login</Label>
                    <Input
                      id="maxLoginAttempts"
                      type="number"
                      min="3"
                      max="10"
                      {...securityForm.register("maxLoginAttempts", { valueAsNumber: true })}
                    />
                    <p className="text-xs text-muted-foreground">Entre 3 y 10 intentos</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="passwordMinLength">Longitud mínima de contraseña</Label>
                    <Input
                      id="passwordMinLength"
                      type="number"
                      min="6"
                      max="20"
                      {...securityForm.register("passwordMinLength", { valueAsNumber: true })}
                    />
                    <p className="text-xs text-muted-foreground">Entre 6 y 20 caracteres</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ipWhitelist">Lista blanca de IPs (opcional)</Label>
                  <Textarea
                    id="ipWhitelist"
                    {...securityForm.register("ipWhitelist")}
                    placeholder="192.168.1.1, 10.0.0.1"
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    IPs separadas por comas. Dejar vacío para permitir todas las IPs.
                  </p>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Autenticación de dos factores</Label>
                      <p className="text-sm text-muted-foreground">Requerir 2FA para todos los usuarios</p>
                    </div>
                    <Switch
                      checked={securityForm.watch("requireTwoFactor")}
                      onCheckedChange={(checked) => securityForm.setValue("requireTwoFactor", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Permitir acceso API</Label>
                      <p className="text-sm text-muted-foreground">Habilitar acceso a la API REST</p>
                    </div>
                    <Switch
                      checked={securityForm.watch("allowApiAccess")}
                      onCheckedChange={(checked) => securityForm.setValue("allowApiAccess", checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Registro de auditoría</Label>
                      <p className="text-sm text-muted-foreground">Registrar todas las acciones del sistema</p>
                    </div>
                    <Switch
                      checked={securityForm.watch("auditLogging")}
                      onCheckedChange={(checked) => securityForm.setValue("auditLogging", checked)}
                    />
                  </div>
                </div>

                {securityForm.watch("requireTwoFactor") && (
                  <Alert>
                    <Info className="h-4 w-4" />
                    <AlertDescription>
                      Al activar 2FA, todos los usuarios deberán configurar autenticación de dos factores en su próximo
                      inicio de sesión.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="submit" disabled={saving === "security"} className="min-w-32">
                {saving === "security" ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Guardar cambios
                  </>
                )}
              </Button>
            </div>
          </form>
        </TabsContent>

        {/* Data Management */}
        <TabsContent value="data">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="h-5 w-5" />
                  Gestión de Datos
                </CardTitle>
                <CardDescription>Exportar e importar datos del sistema</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="font-medium">Exportar datos</h4>
                      <p className="text-sm text-muted-foreground">
                        Descarga una copia de seguridad de todos los datos del sistema
                      </p>
                    </div>
                    <Button onClick={handleExport} disabled={exporting} variant="outline">
                      {exporting ? (
                        <>
                          <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                          Exportando...
                        </>
                      ) : (
                        <>
                          <Download className="mr-2 h-4 w-4" />
                          Exportar
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <h4 className="font-medium">Importar datos</h4>
                      <p className="text-sm text-muted-foreground">Restaura datos desde un archivo de respaldo</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImport}
                        disabled={importing}
                        className="hidden"
                        id="import-file"
                      />
                      <Button asChild disabled={importing} variant="outline">
                        <label htmlFor="import-file" className="cursor-pointer">
                          {importing ? (
                            <>
                              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                              Importando...
                            </>
                          ) : (
                            <>
                              <Upload className="mr-2 h-4 w-4" />
                              Importar
                            </>
                          )}
                        </label>
                      </Button>
                    </div>
                  </div>
                </div>

                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Importante:</strong> La importación de datos reemplazará toda la información existente.
                    Asegúrate de tener una copia de seguridad antes de proceder.
                  </AlertDescription>
                </Alert>

                <div className="space-y-2">
                  <h4 className="font-medium">Información del sistema</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <p>
                        <strong>Última actualización:</strong>
                      </p>
                      <p className="text-muted-foreground">
                        {format(config.lastUpdated, "dd/MM/yyyy 'a las' HH:mm", { locale: es })}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p>
                        <strong>Actualizado por:</strong>
                      </p>
                      <p className="text-muted-foreground">{config.updatedBy}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
