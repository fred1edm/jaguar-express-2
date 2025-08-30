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
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { ZoneForm } from "@/components/zones/zone-form"
import { zonesApi } from "@/lib/api/zones"
import { formatDateTime } from "@/lib/utils/format"
import type { Zone } from "@/lib/types"
import { Plus, Search, Edit, Trash2, ArrowUp, ArrowDown } from "lucide-react"

export default function ZonasPage() {
  const [zones, setZones] = useState<Zone[]>([])
  const [filteredZones, setFilteredZones] = useState<Zone[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [selectedZone, setSelectedZone] = useState<Zone | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()

  useEffect(() => {
    loadZones()
  }, [])

  useEffect(() => {
    const filtered = zones.filter(
      (zone) =>
        zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        zone.slug.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredZones(filtered)
  }, [zones, searchTerm])

  const loadZones = async () => {
    try {
      setIsLoading(true)
      const data = await zonesApi.getAll()
      setZones(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las zonas",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreate = () => {
    setSelectedZone(null)
    setIsFormOpen(true)
  }

  const handleEdit = (zone: Zone) => {
    setSelectedZone(zone)
    setIsFormOpen(true)
  }

  const handleDelete = (zone: Zone) => {
    setSelectedZone(zone)
    setIsDeleteOpen(true)
  }

  const handleFormSubmit = async (data: any) => {
    try {
      setIsSubmitting(true)
      if (selectedZone) {
        await zonesApi.update(selectedZone.id, data)
        toast({
          title: "Zona actualizada",
          description: "La zona se actualizó correctamente",
        })
      } else {
        await zonesApi.create(data)
        toast({
          title: "Zona creada",
          description: "La zona se creó correctamente",
        })
      }
      setIsFormOpen(false)
      loadZones()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo guardar la zona",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!selectedZone) return

    try {
      await zonesApi.delete(selectedZone.id)
      toast({
        title: "Zona eliminada",
        description: "La zona se eliminó correctamente",
      })
      setIsDeleteOpen(false)
      loadZones()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la zona",
        variant: "destructive",
      })
    }
  }

  const handleMoveUp = async (zone: Zone) => {
    const currentIndex = zones.findIndex((z) => z.id === zone.id)
    if (currentIndex <= 0) return

    const newZones = [...zones]
    const temp = newZones[currentIndex - 1].order
    newZones[currentIndex - 1].order = newZones[currentIndex].order
    newZones[currentIndex].order = temp

    try {
      await zonesApi.reorder([
        { id: newZones[currentIndex - 1].id, order: newZones[currentIndex - 1].order },
        { id: newZones[currentIndex].id, order: newZones[currentIndex].order },
      ])
      loadZones()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo reordenar las zonas",
        variant: "destructive",
      })
    }
  }

  const handleMoveDown = async (zone: Zone) => {
    const currentIndex = zones.findIndex((z) => z.id === zone.id)
    if (currentIndex >= zones.length - 1) return

    const newZones = [...zones]
    const temp = newZones[currentIndex + 1].order
    newZones[currentIndex + 1].order = newZones[currentIndex].order
    newZones[currentIndex].order = temp

    try {
      await zonesApi.reorder([
        { id: newZones[currentIndex].id, order: newZones[currentIndex].order },
        { id: newZones[currentIndex + 1].id, order: newZones[currentIndex + 1].order },
      ])
      loadZones()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo reordenar las zonas",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Zonas</h1>
            <p className="text-muted-foreground">Gestiona las zonas de delivery disponibles</p>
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
          <h1 className="text-3xl font-bold">Zonas</h1>
          <p className="text-muted-foreground">Gestiona las zonas de delivery disponibles</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva Zona
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listado de Zonas</CardTitle>
          <CardDescription>Las zonas definen las áreas de delivery disponibles para los restaurantes</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre o slug..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Orden</TableHead>
                <TableHead>Nombre</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Creado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredZones.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    {searchTerm ? "No se encontraron zonas" : "No hay zonas configuradas"}
                  </TableCell>
                </TableRow>
              ) : (
                filteredZones.map((zone, index) => (
                  <TableRow key={zone.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{zone.order}</Badge>
                        <div className="flex flex-col gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleMoveUp(zone)}
                            disabled={index === 0}
                          >
                            <ArrowUp className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6"
                            onClick={() => handleMoveDown(zone)}
                            disabled={index === filteredZones.length - 1}
                          >
                            <ArrowDown className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{zone.name}</TableCell>
                    <TableCell>
                      <code className="text-sm bg-muted px-2 py-1 rounded">{zone.slug}</code>
                    </TableCell>
                    <TableCell>{formatDateTime(zone.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(zone)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(zone)}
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{selectedZone ? "Editar Zona" : "Nueva Zona"}</DialogTitle>
            <DialogDescription>
              {selectedZone ? "Modifica los datos de la zona" : "Completa los datos para crear una nueva zona"}
            </DialogDescription>
          </DialogHeader>
          <ZoneForm
            zone={selectedZone || undefined}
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
            <AlertDialogTitle>¿Eliminar zona?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La zona "{selectedZone?.name}" será eliminada permanentemente.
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
