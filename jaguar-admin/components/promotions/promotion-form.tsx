"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import type { z } from "zod"
import { CalendarIcon, Loader2 } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { promotionSchema, type Promotion } from "@/lib/api/promotions"
import { useRestaurants } from "@/lib/stores/ui-store"
import { cn } from "@/lib/utils"

type PromotionFormData = z.infer<typeof promotionSchema>

interface PromotionFormProps {
  promotion?: Promotion
  onSubmit: (data: PromotionFormData) => Promise<void>
  onCancel: () => void
}

export function PromotionForm({ promotion, onSubmit, onCancel }: PromotionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { restaurants } = useRestaurants()

  const form = useForm<PromotionFormData>({
    resolver: zodResolver(promotionSchema),
    defaultValues: {
      name: promotion?.name || "",
      description: promotion?.description || "",
      businessId: promotion?.businessId || "",
      discountType: promotion?.discountType || "PERCENTAGE",
      discountValue: promotion?.discountValue || 0,
      minimumOrder: promotion?.minimumOrder || undefined,
      validFrom: promotion?.validFrom || new Date(),
      validTo: promotion?.validTo || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      usageLimit: promotion?.usageLimit || undefined,
      imageUrl: promotion?.imageUrl || "",
      isActive: promotion?.isActive ?? true,
    },
  })

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    control,
  } = form
  const discountType = watch("discountType")
  const validFrom = watch("validFrom")
  const validTo = watch("validTo")

  const handleFormSubmit = async (data: PromotionFormData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Información básica</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre de la promoción *</Label>
              <Input id="name" {...register("name")} placeholder="Ej: 20% de descuento en pizzas" />
              {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="businessId">Restaurante *</Label>
              <Select value={watch("businessId")} onValueChange={(value) => setValue("businessId", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar restaurante" />
                </SelectTrigger>
                <SelectContent>
                  {restaurants.map((restaurant) => (
                    <SelectItem key={restaurant.id} value={restaurant.id}>
                      {restaurant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.businessId && <p className="text-sm text-red-600">{errors.businessId.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descripción *</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Describe los términos y condiciones de la promoción"
              rows={3}
            />
            {errors.description && <p className="text-sm text-red-600">{errors.description.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">URL de imagen (opcional)</Label>
            <Input id="imageUrl" {...register("imageUrl")} placeholder="https://ejemplo.com/imagen.jpg" />
            {errors.imageUrl && <p className="text-sm text-red-600">{errors.imageUrl.message}</p>}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Configuración del descuento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="discountType">Tipo de descuento *</Label>
              <Select
                value={discountType}
                onValueChange={(value: "PERCENTAGE" | "FIXED_AMOUNT") => setValue("discountType", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERCENTAGE">Porcentaje (%)</SelectItem>
                  <SelectItem value="FIXED_AMOUNT">Monto fijo (S/)</SelectItem>
                </SelectContent>
              </Select>
              {errors.discountType && <p className="text-sm text-red-600">{errors.discountType.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="discountValue">
                Valor del descuento * {discountType === "PERCENTAGE" ? "(%)" : "(S/)"}
              </Label>
              <Input
                id="discountValue"
                type="number"
                step="0.01"
                min="0"
                max={discountType === "PERCENTAGE" ? "100" : undefined}
                {...register("discountValue", { valueAsNumber: true })}
                placeholder={discountType === "PERCENTAGE" ? "20" : "10.00"}
              />
              {errors.discountValue && <p className="text-sm text-red-600">{errors.discountValue.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="minimumOrder">Pedido mínimo (S/) - Opcional</Label>
              <Input
                id="minimumOrder"
                type="number"
                step="0.01"
                min="0"
                {...register("minimumOrder", { valueAsNumber: true })}
                placeholder="50.00"
              />
              {errors.minimumOrder && <p className="text-sm text-red-600">{errors.minimumOrder.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="usageLimit">Límite de uso - Opcional</Label>
              <Input
                id="usageLimit"
                type="number"
                min="1"
                {...register("usageLimit", { valueAsNumber: true })}
                placeholder="100"
              />
              {errors.usageLimit && <p className="text-sm text-red-600">{errors.usageLimit.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Período de validez</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Fecha de inicio *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !validFrom && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {validFrom ? format(validFrom, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={validFrom}
                    onSelect={(date) => date && setValue("validFrom", date)}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.validFrom && <p className="text-sm text-red-600">{errors.validFrom.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Fecha de fin *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !validTo && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {validTo ? format(validTo, "PPP", { locale: es }) : <span>Seleccionar fecha</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={validTo}
                    onSelect={(date) => date && setValue("validTo", date)}
                    disabled={(date) => date < (validFrom || new Date())}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {errors.validTo && <p className="text-sm text-red-600">{errors.validTo.message}</p>}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Estado</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch
              id="isActive"
              checked={watch("isActive")}
              onCheckedChange={(checked) => setValue("isActive", checked)}
            />
            <Label htmlFor="isActive">Promoción activa</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {promotion ? "Actualizar promoción" : "Crear promoción"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
          Cancelar
        </Button>
      </div>
    </form>
  )
}
