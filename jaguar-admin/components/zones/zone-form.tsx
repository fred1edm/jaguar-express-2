"use client"

import type React from "react"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import type { Zone } from "@/lib/types"

const zoneSchema = z.object({
  name: z.string().min(1, "El nombre es requerido").max(100, "El nombre es muy largo"),
  slug: z
    .string()
    .min(1, "El slug es requerido")
    .max(100, "El slug es muy largo")
    .regex(/^[a-z0-9-]+$/, "El slug solo puede contener letras minúsculas, números y guiones"),
  order: z.number().min(1, "El orden debe ser mayor a 0"),
})

type ZoneFormData = z.infer<typeof zoneSchema>

interface ZoneFormProps {
  zone?: Zone
  onSubmit: (data: ZoneFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
}

export function ZoneForm({ zone, onSubmit, onCancel, isLoading = false }: ZoneFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ZoneFormData>({
    resolver: zodResolver(zoneSchema),
    defaultValues: {
      name: zone?.name || "",
      slug: zone?.slug || "",
      order: zone?.order || 1,
    },
  })

  const nameValue = watch("name")

  // Auto-generate slug from name
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const name = e.target.value
    if (!zone) {
      // Only auto-generate slug for new zones
      const slug = name
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-")
        .trim()
      setValue("slug", slug)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{zone ? "Editar Zona" : "Nueva Zona"}</CardTitle>
        <CardDescription>
          {zone ? "Modifica los datos de la zona" : "Completa los datos para crear una nueva zona"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nombre</Label>
            <Input
              id="name"
              placeholder="Ej: Centro de Lima"
              {...register("name")}
              onChange={(e) => {
                register("name").onChange(e)
                handleNameChange(e)
              }}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" placeholder="centro-lima" {...register("slug")} />
            {errors.slug && <p className="text-sm text-destructive">{errors.slug.message}</p>}
            <p className="text-xs text-muted-foreground">
              URL amigable para la zona. Solo letras minúsculas, números y guiones.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="order">Orden</Label>
            <Input id="order" type="number" min="1" {...register("order", { valueAsNumber: true })} />
            {errors.order && <p className="text-sm text-destructive">{errors.order.message}</p>}
            <p className="text-xs text-muted-foreground">
              Orden de aparición en los listados (menor número = mayor prioridad)
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : zone ? "Actualizar" : "Crear"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancelar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
