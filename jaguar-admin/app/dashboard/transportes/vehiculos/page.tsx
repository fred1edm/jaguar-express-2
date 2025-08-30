"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
import { useToast } from "@/hooks/use-toast"
import { transportationApi } from "@/lib/api/transportation"
import { VehicleTypeForm } from "@/components/transportation/vehicle-type-form"
import type { TipoVehiculo } from "@/lib/types"
import { Plus, Search, Edit, Trash2, ChevronUp, ChevronDown, Truck, ImageIcon } from "lucide-react"

export default function VehiculosPage() {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const [searchTerm, setSearchTerm] = useState("")
  const [formOpen, setFormOpen] = useState(false)
  const [editingVehicle, setEditingVehicle] = useState<TipoVehiculo | undefined>()
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<TipoVehiculo | null>(null)

  const { data: vehicleTypes, isLoading } = useQuery({
    queryKey: ["vehicle-types"],
    queryFn: transportationApi.getVehicleTypes,
  })

  const createMutation = useMutation({
    mutationFn: transportationApi.createVehicleType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicle-types"] })
      toast({
        title: "Tipo de vehículo creado",
        description: "El nuevo tipo de vehículo se ha agregado correctamente.",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo crear el tipo de vehículo.",
        variant: "destructive",
      })
    },
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<TipoVehiculo> }) =>
      transportationApi.updateVehicleType(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicle-types"] })
      toast({
        title: "Tipo de vehículo actualizado",
        description: "Los cambios se han guardado correctamente.",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo actualizar el tipo de vehículo.",
        variant: "destructive",
      })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: transportationApi.deleteVehicleType,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["vehicle-types"] })
      toast({
        title: "Tipo de vehículo eliminado",
        description: "El tipo de vehículo se ha eliminado correctamente.",
      })
    },
    onError: () => {
      toast({
        title: "Error",
        description: "No se pudo eliminar el tipo de vehículo.",
        variant: "destructive",
      })
    },
  })

  const filteredVehicles =
    vehicleTypes?.filter(
      (vehicle) =>
        vehicle.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vehicle.capacityLabel?.toLowerCase().includes(searchTerm.toLowerCase()),
    ) || []

  const maxOrder = Math.max(...(vehicleTypes?.map((v) => v.order) || [0]))

  const handleCreate = async (data: any) => {
    await createMutation.mutateAsync(data)
  }

  const handleEdit = async (data: any) => {
    if (!editingVehicle) return
    await updateMutation.mutateAsync({ id: editingVehicle.id, data })
    setEditingVehicle(undefined)
  }

  const handleToggleEnabled = async (vehicle: TipoVehiculo) => {
    await updateMutation.mutateAsync({
      id: vehicle.id,
      data: { enabled: !vehicle.enabled },
    })
  }

  const handleMoveOrder = async (vehicle: TipoVehiculo, direction: "up" | "down") => {
    const newOrder = direction === "up" ? vehicle.order - 1 : vehicle.order + 1
    if (newOrder < 1 || newOrder > maxOrder) return

    await updateMutation.mutateAsync({
      id: vehicle.id,
      data: { order: newOrder },
    })
  }

  const handleDeleteClick = (vehicle: TipoVehiculo) => {
    setVehicleToDelete(vehicle)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!vehicleToDelete) return
    await deleteMutation.mutateAsync(vehicleToDelete.id)
    setDeleteDialogOpen(false)
    setVehicleToDelete(null)
  }

  const openCreateForm = () => {
    setEditingVehicle(undefined)
    setFormOpen(true)
  }

  const openEditForm = (vehicle: TipoVehiculo) => {
    setEditingVehicle(vehicle)
    setFormOpen(true)
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <div className="h-8 w-64 bg-muted animate-pulse rounded" />
            <div className="h-4 w-96 bg-muted animate-pulse rounded" />
          </div>
          <div className="h-10 w-32 bg-muted animate-pulse rounded" />
        </div>
        <div className="border rounded-lg">
          <div className="p-6 space-y-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="h-12 w-12 bg-muted animate-pulse rounded" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                  <div className="h-3 w-48 bg-muted animate-pulse rounded" />
                </div>
                <div className="h-6 w-16 bg-muted animate-pulse rounded" />
                <div className="h-8 w-24 bg-muted animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Tipos de Vehículo</h1>
          <p className="text-muted-foreground">
            Gestiona los tipos de vehículos disponibles para el servicio de transporte
          </p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Vehículo
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Vehículos</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicleTypes?.length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vehículos Activos</CardTitle>
            <Truck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicleTypes?.filter((v) => v.enabled).length || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vehículos Inactivos</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vehicleTypes?.filter((v) => !v.enabled).length || 0}</div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <Card>
        <CardHeader>
          <CardTitle>Buscar Vehículos</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o capacidad..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Vehicle Types Table */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Vehículos</CardTitle>
          <CardDescription>
            {filteredVehicles.length} vehículo{filteredVehicles.length !== 1 ? "s" : ""} encontrado
            {filteredVehicles.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredVehicles.length === 0 ? (
            <div className="text-center py-8">
              <Truck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No hay vehículos</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm
                  ? "No se encontraron vehículos con ese criterio"
                  : "Comienza agregando tu primer tipo de vehículo"}
              </p>
              {!searchTerm && (
                <Button onClick={openCreateForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Agregar Vehículo
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">Orden</TableHead>
                  <TableHead>Imagen</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Capacidad</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredVehicles.map((vehicle) => (
                  <TableRow key={vehicle.id}>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <span className="font-medium">{vehicle.order}</span>
                        <div className="flex flex-col">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleMoveOrder(vehicle, "up")}
                            disabled={vehicle.order === 1 || updateMutation.isPending}
                          >
                            <ChevronUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleMoveOrder(vehicle, "down")}
                            disabled={vehicle.order === maxOrder || updateMutation.isPending}
                          >
                            <ChevronDown className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {vehicle.imageUrl ? (
                        <img
                          src={vehicle.imageUrl || "/placeholder.svg"}
                          alt={vehicle.name}
                          className="w-12 h-12 object-cover rounded border"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-muted rounded border flex items-center justify-center">
                          <ImageIcon className="h-6 w-6 text-muted-foreground" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{vehicle.name}</div>
                    </TableCell>
                    <TableCell>
                      {vehicle.capacityLabel ? (
                        <span className="text-sm text-muted-foreground">{vehicle.capacityLabel}</span>
                      ) : (
                        <span className="text-sm text-muted-foreground italic">Sin especificar</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={vehicle.enabled}
                          onCheckedChange={() => handleToggleEnabled(vehicle)}
                          disabled={updateMutation.isPending}
                        />
                        <Badge variant={vehicle.enabled ? "default" : "secondary"}>
                          {vehicle.enabled ? "Activo" : "Inactivo"}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEditForm(vehicle)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(vehicle)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Forms and Dialogs */}
      <VehicleTypeForm
        vehicleType={editingVehicle}
        open={formOpen}
        onOpenChange={setFormOpen}
        onSubmit={editingVehicle ? handleEdit : handleCreate}
        maxOrder={maxOrder}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar tipo de vehículo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. Se eliminará permanentemente el tipo de vehículo "
              {vehicleToDelete?.name}" del sistema.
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
