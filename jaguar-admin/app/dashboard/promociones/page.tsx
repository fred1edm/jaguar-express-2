"use client"

import { useState, useEffect } from "react"
import { Plus, Search, Edit, Trash2, ToggleLeft, ToggleRight, Calendar, Target } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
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
import { promotionsApi, type Promotion } from "@/lib/api/promotions"
import { useRestaurants } from "@/lib/stores/ui-store"
import { PromotionForm } from "@/components/promotions/promotion-form"
import { formatCurrency } from "@/lib/utils/format"

export default function PromotionsPage() {
  const [promotions, setPromotions] = useState<Promotion[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedRestaurant, setSelectedRestaurant] = useState<string>("all") // Updated default value
  const [statusFilter, setStatusFilter] = useState<string>("all") // Updated default value
  const [showForm, setShowForm] = useState(false)
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null)
  const [deletingPromotion, setDeletingPromotion] = useState<Promotion | null>(null)

  const { toast } = useToast()
  const { restaurants, loadRestaurants } = useRestaurants()

  useEffect(() => {
    loadRestaurants()
    loadPromotions()
  }, [])

  const loadPromotions = async () => {
    try {
      setLoading(true)
      const filters: any = {}

      if (selectedRestaurant !== "all") filters.businessId = selectedRestaurant
      if (statusFilter === "active") filters.isActive = true
      if (statusFilter === "inactive") filters.isActive = false
      if (searchTerm) filters.search = searchTerm

      const data = await promotionsApi.getAll(filters)
      setPromotions(data)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las promociones",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadPromotions()
    }, 300)

    return () => clearTimeout(timeoutId)
  }, [searchTerm, selectedRestaurant, statusFilter])

  const handleCreatePromotion = async (data: any) => {
    try {
      await promotionsApi.create(data)
      toast({
        title: "Éxito",
        description: "Promoción creada correctamente",
      })
      setShowForm(false)
      loadPromotions()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo crear la promoción",
        variant: "destructive",
      })
    }
  }

  const handleUpdatePromotion = async (data: any) => {
    if (!editingPromotion) return

    try {
      await promotionsApi.update(editingPromotion.id, data)
      toast({
        title: "Éxito",
        description: "Promoción actualizada correctamente",
      })
      setEditingPromotion(null)
      loadPromotions()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo actualizar la promoción",
        variant: "destructive",
      })
    }
  }

  const handleDeletePromotion = async () => {
    if (!deletingPromotion) return

    try {
      await promotionsApi.delete(deletingPromotion.id)
      toast({
        title: "Éxito",
        description: "Promoción eliminada correctamente",
      })
      setDeletingPromotion(null)
      loadPromotions()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la promoción",
        variant: "destructive",
      })
    }
  }

  const handleToggleActive = async (promotion: Promotion) => {
    try {
      await promotionsApi.toggleActive(promotion.id)
      toast({
        title: "Éxito",
        description: `Promoción ${promotion.isActive ? "desactivada" : "activada"} correctamente`,
      })
      loadPromotions()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo cambiar el estado de la promoción",
        variant: "destructive",
      })
    }
  }

  const getDiscountText = (promotion: Promotion) => {
    if (promotion.discountType === "PERCENTAGE") {
      return `${promotion.discountValue}% de descuento`
    }
    return `S/ ${promotion.discountValue} de descuento`
  }

  const getStatusBadge = (promotion: Promotion) => {
    const now = new Date()
    const isExpired = promotion.validTo < now
    const isNotStarted = promotion.validFrom > now

    if (!promotion.isActive) {
      return <Badge variant="secondary">Inactiva</Badge>
    }

    if (isExpired) {
      return <Badge variant="destructive">Expirada</Badge>
    }

    if (isNotStarted) {
      return <Badge variant="outline">Programada</Badge>
    }

    return (
      <Badge variant="default" className="bg-green-600">
        Activa
      </Badge>
    )
  }

  const getUsageProgress = (promotion: Promotion) => {
    if (!promotion.usageLimit) return null

    const percentage = (promotion.usedCount / promotion.usageLimit) * 100
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="w-16 bg-gray-200 rounded-full h-2">
          <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${Math.min(percentage, 100)}%` }} />
        </div>
        <span>
          {promotion.usedCount}/{promotion.usageLimit}
        </span>
      </div>
    )
  }

  if (loading) {
    return <div>Cargando promociones...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Promociones</h1>
          <p className="text-muted-foreground">Gestiona las promociones y descuentos de los restaurantes</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva promoción
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Buscar promociones..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <Select value={selectedRestaurant} onValueChange={setSelectedRestaurant}>
              <SelectTrigger className="w-full sm:w-64">
                <SelectValue placeholder="Todos los restaurantes" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los restaurantes</SelectItem> {/* Updated value prop */}
                {restaurants.map((restaurant) => (
                  <SelectItem key={restaurant.id} value={restaurant.id}>
                    {restaurant.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Todos los estados" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem> {/* Updated value prop */}
                <SelectItem value="active">Activas</SelectItem>
                <SelectItem value="inactive">Inactivas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de promociones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Promociones ({promotions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {promotions.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No se encontraron promociones</div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Promoción</TableHead>
                    <TableHead>Restaurante</TableHead>
                    <TableHead>Descuento</TableHead>
                    <TableHead>Período</TableHead>
                    <TableHead>Uso</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {promotions.map((promotion) => (
                    <TableRow key={promotion.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{promotion.name}</div>
                          <div className="text-sm text-muted-foreground line-clamp-1">{promotion.description}</div>
                          {promotion.minimumOrder && (
                            <div className="text-xs text-muted-foreground">
                              Pedido mín: {formatCurrency(promotion.minimumOrder)}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{promotion.businessName}</div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium text-green-600">{getDiscountText(promotion)}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {format(promotion.validFrom, "dd/MM/yy", { locale: es })}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            hasta {format(promotion.validTo, "dd/MM/yy", { locale: es })}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{promotion.usedCount} usos</div>
                          {getUsageProgress(promotion)}
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(promotion)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => handleToggleActive(promotion)}>
                            {promotion.isActive ? (
                              <ToggleRight className="h-4 w-4 text-green-600" />
                            ) : (
                              <ToggleLeft className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setEditingPromotion(promotion)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => setDeletingPromotion(promotion)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog para crear/editar promoción */}
      <Dialog
        open={showForm || !!editingPromotion}
        onOpenChange={(open) => {
          if (!open) {
            setShowForm(false)
            setEditingPromotion(null)
          }
        }}
      >
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingPromotion ? "Editar promoción" : "Nueva promoción"}</DialogTitle>
          </DialogHeader>
          <PromotionForm
            promotion={editingPromotion || undefined}
            onSubmit={editingPromotion ? handleUpdatePromotion : handleCreatePromotion}
            onCancel={() => {
              setShowForm(false)
              setEditingPromotion(null)
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Dialog de confirmación para eliminar */}
      <AlertDialog open={!!deletingPromotion} onOpenChange={() => setDeletingPromotion(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar promoción?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción no se puede deshacer. La promoción "{deletingPromotion?.name}" será eliminada permanentemente.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePromotion}>Eliminar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
