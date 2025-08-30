"use client"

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
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { restaurantsApi } from "@/lib/api/restaurants"
import { productsApi } from "@/lib/api/products"
import { formatCurrency } from "@/lib/utils/format"
import type { Product, Restaurant } from "@/lib/types"
import { Package, DollarSign, Clock, Star, ImageIcon } from "lucide-react"

const productSchema = z.object({
  businessId: z.string().min(1, "Debe seleccionar un restaurante"),
  name: z.string().min(1, "El nombre es requerido").max(100, "El nombre es muy largo"),
  category: z.string().min(1, "La categoría es requerida").max(50, "La categoría es muy larga"),
  price: z.number().min(0.01, "El precio debe ser mayor a 0").max(999.99, "El precio es muy alto"),
  description: z.string().max(500, "La descripción es muy larga").optional(),
  image: z.string().url("URL inválida").optional().or(z.literal("")),
  preparationTime: z.number().min(1, "El tiempo debe ser mayor a 0").max(180, "El tiempo es muy largo").optional(),
  promoted: z.boolean(),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormProps {
  product?: Product
  onSubmit: (data: ProductFormData) => Promise<void>
  onCancel: () => void
  isLoading?: boolean
  preselectedBusinessId?: string
}

export function ProductForm({
  product,
  onSubmit,
  onCancel,
  isLoading = false,
  preselectedBusinessId,
}: ProductFormProps) {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loadingRestaurants, setLoadingRestaurants] = useState(true)
  const [loadingCategories, setLoadingCategories] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    watch,
    setValue,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      businessId: product?.businessId || preselectedBusinessId || "",
      name: product?.name || "",
      category: product?.category || "",
      price: product?.price || 0,
      description: product?.description || "",
      image: product?.image || "",
      preparationTime: product?.preparationTime || undefined,
      promoted: product?.promoted || false,
    },
  })

  const businessIdValue = watch("businessId")
  const priceValue = watch("price")

  useEffect(() => {
    const loadRestaurants = async () => {
      try {
        const data = await restaurantsApi.getAll()
        setRestaurants(data.filter((r) => r.status === "PUBLISHED"))
      } catch (error) {
        console.error("Error loading restaurants:", error)
      } finally {
        setLoadingRestaurants(false)
      }
    }
    loadRestaurants()
  }, [])

  useEffect(() => {
    if (businessIdValue) {
      const loadCategories = async () => {
        try {
          setLoadingCategories(true)
          const data = await productsApi.getCategories(businessIdValue)
          setCategories(data)
        } catch (error) {
          console.error("Error loading categories:", error)
        } finally {
          setLoadingCategories(false)
        }
      }
      loadCategories()
    }
  }, [businessIdValue])

  const getSelectedRestaurant = () => {
    return restaurants.find((r) => r.id === businessIdValue)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" />
          {product ? "Editar Producto" : "Nuevo Producto"}
        </CardTitle>
        <CardDescription>
          {product ? "Modifica los datos del producto" : "Completa los datos para crear un nuevo producto"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Restaurant Selection */}
          <div className="space-y-2">
            <Label htmlFor="businessId">Restaurante *</Label>
            <Controller
              name="businessId"
              control={control}
              render={({ field }) => (
                <Select onValueChange={field.onChange} value={field.value} disabled={!!product}>
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar restaurante" />
                  </SelectTrigger>
                  <SelectContent>
                    {loadingRestaurants ? (
                      <SelectItem value="" disabled>
                        Cargando restaurantes...
                      </SelectItem>
                    ) : (
                      restaurants.map((restaurant) => (
                        <SelectItem key={restaurant.id} value={restaurant.id}>
                          <div className="flex items-center gap-2">
                            <Avatar className="h-6 w-6">
                              <AvatarImage src={restaurant.logoUrl || "/placeholder.svg"} alt={restaurant.name} />
                              <AvatarFallback className="text-xs">
                                {restaurant.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")
                                  .toUpperCase()
                                  .slice(0, 2)}
                              </AvatarFallback>
                            </Avatar>
                            {restaurant.name}
                          </div>
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
              )}
            />
            {errors.businessId && <p className="text-sm text-destructive">{errors.businessId.message}</p>}
            {product && (
              <p className="text-xs text-muted-foreground">
                No se puede cambiar el restaurante de un producto existente
              </p>
            )}
          </div>

          {/* Selected Restaurant Info */}
          {businessIdValue && getSelectedRestaurant() && (
            <Card className="bg-muted/50">
              <CardContent className="pt-4">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={getSelectedRestaurant()?.logoUrl || "/placeholder.svg"} />
                    <AvatarFallback>
                      {getSelectedRestaurant()
                        ?.name.split(" ")
                        .map((n) => n[0])
                        .join("")
                        .toUpperCase()
                        .slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{getSelectedRestaurant()?.name}</p>
                    <p className="text-sm text-muted-foreground">{getSelectedRestaurant()?.shortDescription}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Product Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre del Producto *</Label>
              <Input id="name" placeholder="Ej: Pizza Margherita" {...register("name")} />
              {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoría *</Label>
              <div className="flex gap-2">
                <Input
                  id="category"
                  placeholder="Ej: Pizzas, Pastas, Bebidas"
                  {...register("category")}
                  list="categories"
                />
                <datalist id="categories">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              {errors.category && <p className="text-sm text-destructive">{errors.category.message}</p>}
              {categories.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  <span className="text-xs text-muted-foreground">Categorías existentes:</span>
                  {categories.slice(0, 5).map((category) => (
                    <Badge
                      key={category}
                      variant="outline"
                      className="text-xs cursor-pointer"
                      onClick={() => setValue("category", category)}
                    >
                      {category}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descripción</Label>
            <Textarea
              id="description"
              placeholder="Describe los ingredientes, preparación o características especiales..."
              rows={3}
              {...register("description")}
            />
            {errors.description && <p className="text-sm text-destructive">{errors.description.message}</p>}
          </div>

          {/* Price and Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Precio (S/) *</Label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="999.99"
                  placeholder="0.00"
                  className="pl-10"
                  {...register("price", { valueAsNumber: true })}
                />
              </div>
              {errors.price && <p className="text-sm text-destructive">{errors.price.message}</p>}
              {priceValue > 0 && (
                <p className="text-sm text-muted-foreground">Precio final: {formatCurrency(priceValue)}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="preparationTime">Tiempo de Preparación (minutos)</Label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="preparationTime"
                  type="number"
                  min="1"
                  max="180"
                  placeholder="15"
                  className="pl-10"
                  {...register("preparationTime", { valueAsNumber: true })}
                />
              </div>
              {errors.preparationTime && <p className="text-sm text-destructive">{errors.preparationTime.message}</p>}
            </div>
          </div>

          {/* Image */}
          <div className="space-y-2">
            <Label htmlFor="image">URL de la Imagen</Label>
            <div className="relative">
              <ImageIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input id="image" placeholder="https://..." className="pl-10" {...register("image")} />
            </div>
            {errors.image && <p className="text-sm text-destructive">{errors.image.message}</p>}
            {watch("image") && (
              <div className="mt-2">
                <img
                  src={watch("image") || "/placeholder.svg"}
                  alt="Vista previa"
                  className="w-32 h-32 object-cover rounded-lg border"
                  onError={(e) => {
                    e.currentTarget.style.display = "none"
                  }}
                />
              </div>
            )}
          </div>

          {/* Promoted */}
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4" />
                <Label htmlFor="promoted">Producto Promocionado</Label>
              </div>
              <p className="text-xs text-muted-foreground">
                Los productos promocionados aparecen con prioridad en los listados del cliente
              </p>
            </div>
            <Controller
              name="promoted"
              control={control}
              render={({ field }) => <Switch checked={field.value} onCheckedChange={field.onChange} />}
            />
          </div>

          <div className="flex gap-2 pt-4 border-t">
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : product ? "Actualizar" : "Crear"}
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
