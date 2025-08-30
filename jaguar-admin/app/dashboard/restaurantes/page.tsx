"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import { RestaurantForm } from "@/components/restaurants/restaurant-form"
import { restaurantsApi } from "@/lib/api/restaurants"
import { zonesApi } from "@/lib/api/zones"
import { formatDateTime, formatCurrency, isRestaurantOpen } from "@/lib/utils/format"
import type { Restaurant, Zone } from "@/lib/types"
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Star, Clock, MapPin } from "lucide-react"

export default function RestaurantesPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [zones, setZones] = useState<Zone[]>([])
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [zoneFilter, setZoneFilter] = useState<string>("all")
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    let filtered = restaurants

    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (restaurant) =>
          restaurant.name.toLowerCase().includes(search) ||
          restaurant.slug.toLowerCase().includes(search) ||
          restaurant.shortDescription?.toLowerCase().includes(search),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((restaurant) => restaurant.status === statusFilter)
    }

    if (zoneFilter !== "all") {
      filtered = filtered.filter((restaurant) => restaurant.zoneId === zoneFilter)
    }

    setFilteredRestaurants(filtered)
  }, [restaurants, searchTerm, statusFilter, zoneFilter])

  const loadData = async () => {
    try {
      setIsLoading(true)
      const [restaurantsData, zonesData] = await Promise.all([restaurantsApi.getAll(), zonesApi.getAll()])
      setRestaurants(restaurantsData)
      setZones(zonesData)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los datos",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setSelectedRestaurant(null)
    setIsFormOpen(true)
  }

  const handleEdit = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant)
    setIsFormOpen(true)
  }

  const handleDelete = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant)
    setIsDeleteOpen(true)
  }

  const handleFormSubmit = async (data: any) => {
    try {
      setIsSubmitting(true)
      if (selectedRestaurant) {
        await restaurantsApi.update(selectedRestaurant.id, data)
        toast({
          title: "Restaurante actualizado",
          description: "El restaurante se actualizó correctamente",
        })
      } else {
        await restaurantsApi.create(data)
        toast({
          title: "Restaurante creado",
          description: "El restaurante se creó correctamente",
        })
      }
      setIsFormOpen(false)
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar el restaurante",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedRestaurant) return

    try {
      await restaurantsApi.delete(selectedRestaurant.id)
      toast({
        title: "Restaurante eliminado",
        description: "El restaurante se eliminó correctamente",
      })
      setIsDeleteOpen(false)
      loadData()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar el restaurante",
        variant: "destructive",
      })
    }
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

  const getZoneName = (zoneId: string) => {
    const zone = zones.find((z) => z.id === zoneId)
    return zone?.name || "Zona no encontrada"
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Restaurantes</h1>
            <p className="text-muted-foreground">Gestiona los restaurantes y sus configuraciones</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Restaurantes</h1>
          <p className="text-muted-foreground">Gestiona los restaurantes y sus configuraciones</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Restaurante
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de Restaurantes</CardTitle>
          <CardDescription>Administra los restaurantes, sus horarios, precios y configuraciones</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="flex items-center space-x-2 flex-1">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nombre, slug o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="DRAFT">Borrador</SelectItem>
                <SelectItem value="PUBLISHED">Publicado</SelectItem>
                <SelectItem value="PAUSED">Pausado</SelectItem>
              </SelectContent>
            </Select>

            <Select value={zoneFilter} onValueChange={setZoneFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filtrar por zona" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las zonas</SelectItem>
                {zones.map((zone) => (
                  <SelectItem key={zone.id} value={zone.id}>
                    {zone.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurante</TableHead>
                <TableHead>Zona</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Precios</TableHead>
                <TableHead>Configuración</TableHead>
                <TableHead>Actualizado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredRestaurants.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    {searchTerm || statusFilter !== "all" || zoneFilter !== "all"
                      ? "No se encontraron restaurantes"
                      : "No hay restaurantes configurados"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredRestaurants.map((restaurant) => (
                  <TableRow key={restaurant.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={restaurant.logoUrl || "/placeholder.svg"} alt={restaurant.name} />
                          <AvatarFallback>
                            {restaurant.name
                              .split(" ")
                              .map((n) => n[0])
                              .join("")
                              .toUpperCase()
                              .slice(0, 2)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{restaurant.name}</p>
                            {restaurant.promoted && <Star className="h-4 w-4 text-yellow-500" />}
                            {isRestaurantOpen(restaurant.schedule) && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                <Clock className="h-3 w-3 mr-1" />
                                Abierto
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{restaurant.shortDescription}</p>
                          <code className="text-xs bg-muted px-1 py-0.5 rounded">{restaurant.slug}</code>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">{getZoneName(restaurant.zoneId)}</span>
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(restaurant.status)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <p>Mín: {formatCurrency(restaurant.minimumOrder)}</p>
                        <p className="text-muted-foreground">Delivery: {formatCurrency(restaurant.deliveryFee)}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {restaurant.visibleInClient ? (
                          <Eye className="h-4 w-4 text-green-600" />
                        ) : (
                          <EyeOff className="h-4 w-4 text-muted-foreground" />
                        )}
                        {restaurant.promoted && <Star className="h-4 w-4 text-yellow-500" />}
                      </div>
                    </TableCell>
                    <TableCell>{formatDateTime(restaurant.updatedAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(restaurant)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(restaurant)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedRestaurant ? "Editar Restaurante" : "Nuevo Restaurante"}</DialogTitle>
            <DialogDescription>
              {selectedRestaurant
                ? "Modifica los datos del restaurante"
                : "Completa los datos para crear un nuevo restaurante"}
            </DialogDescription>
          </DialogHeader>
          <RestaurantForm
            restaurant={selectedRestaurant || undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
            isLoading={isSubmitting}
          />
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar restaurante?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. El restaurante "{selectedRestaurant?.name}" será eliminado
              permanentemente junto con todos sus productos.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
