"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import type { TipoVehiculo } from "@/lib/types"
import { X, ImageIcon } from "lucide-react"

const vehicleTypeSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(50, "Máximo 50 caracteres"),
  capacityLabel: z.string().optional(),
  imageUrl: z.string().url("URL de imagen inválida").optional().or(z.literal("")),
  enabled: z.boolean(),
  order: z.number().min(1, "El orden debe ser mayor a 0"),
})

type VehicleTypeFormData = z.infer<typeof vehicleTypeSchema>

interface VehicleTypeFormProps {
  vehicleType?: TipoVehiculo
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: VehicleTypeFormData) => Promise<void>
  maxOrder: number
}

export function VehicleTypeForm({ vehicleType, open, onOpenChange, onSubmit, maxOrder }: VehicleTypeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(vehicleType?.imageUrl || null)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<VehicleTypeFormData>({
    resolver: zodResolver(vehicleTypeSchema),
    defaultValues: {
      name: vehicleType?.name || "",
      capacityLabel: vehicleType?.capacityLabel || "",
      imageUrl: vehicleType?.imageUrl || "",
      enabled: vehicleType?.enabled ?? true,
      order: vehicleType?.order || maxOrder + 1,
    },
  })

  const imageUrl = watch("imageUrl")

  const handleFormSubmit = async (data: VehicleTypeFormData) => {
    setIsSubmitting(true)
    try {
      await onSubmit(data)
      reset()
      setImagePreview(null)
      onOpenChange(false)
    } catch (error) {
      console.error("Error submitting form:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleImageUrlChange = (url: string) => {
    setValue("imageUrl", url)
    setImagePreview(url || null)
  }

  const handleClose = () => {
    reset()
    setImagePreview(null)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{vehicleType ? "Editar Tipo de Vehículo" : "Nuevo Tipo de Vehículo"}</DialogTitle>
          <DialogDescription>
            {vehicleType ? "Modifica los datos del tipo de vehículo" : "Agrega un nuevo tipo de vehículo al catálogo"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid gap-4">
            <div>
              <Label htmlFor="name">Nombre del vehículo *</Label>
              <Input id="name" {...register("name")} placeholder="Ej: Moto, Furgón, Camión..." className="mt-1" />
              {errors.name && (
                <Alert className="mt-2">
                  <AlertDescription>{errors.name.message}</AlertDescription>
                </Alert>
              )}
            </div>

            <div>
              <Label htmlFor="capacityLabel">Etiqueta de capacidad</Label>
              <Input
                id="capacityLabel"
                {...register("capacityLabel")}
                placeholder="Ej: hasta 250 kg, hasta 2m³..."
                className="mt-1"
              />
              <p className="text-sm text-muted-foreground mt-1">Información que verán los clientes</p>
            </div>

            <div>
              <Label htmlFor="order">Orden de visualización *</Label>
              <Input
                id="order"
                type="number"
                min="1"
                {...register("order", { valueAsNumber: true })}
                className="mt-1 w-32"
              />
              {errors.order && (
                <Alert className="mt-2">
                  <AlertDescription>{errors.order.message}</AlertDescription>
                </Alert>
              )}
            </div>

            <div>
              <Label htmlFor="imageUrl">URL de imagen</Label>
              <div className="mt-1 space-y-2">
                <Input
                  id="imageUrl"
                  {...register("imageUrl")}
                  placeholder="https://ejemplo.com/imagen.png"
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                />
                {errors.imageUrl && (
                  <Alert>
                    <AlertDescription>{errors.imageUrl.message}</AlertDescription>
                  </Alert>
                )}

                {/* Image Preview */}
                {imagePreview ? (
                  <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-muted">
                    <img
                      src={imagePreview || "/placeholder.svg"}
                      alt="Vista previa"
                      className="w-full h-full object-cover"
                      onError={() => setImagePreview(null)}
                    />
                    <Button
                      type="button"
                      variant="destructive"
                      size="icon"
                      className="absolute top-1 right-1 h-6 w-6"
                      onClick={() => handleImageUrlChange("")}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div className="w-32 h-32 border-2 border-dashed rounded-lg flex items-center justify-center bg-muted">
                    <div className="text-center">
                      <ImageIcon className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-xs text-muted-foreground">Sin imagen</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                id="enabled"
                {...register("enabled")}
                checked={watch("enabled")}
                onCheckedChange={(checked) => setValue("enabled", checked)}
              />
              <Label htmlFor="enabled">Vehículo activo</Label>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Guardando..." : vehicleType ? "Actualizar" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
