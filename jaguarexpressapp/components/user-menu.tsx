'use client'

import { useState } from 'react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import {
  Menu,
  User,
  CreditCard,
  Store,
  Ticket,
  Clock,
  Car,
  MessageCircle,
  Facebook,
  Instagram,
  FileText,
  Shield,
  LogOut,
  Star,
  ChevronRight
} from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

interface UserMenuProps {
  className?: string
}

export function UserMenu({ className }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)

  const menuSections = [
    {
      title: 'Mi cuenta',
      items: [
        { icon: User, label: 'Perfil', action: () => console.log('Perfil') },
        { icon: CreditCard, label: 'LlamaCreditos', action: () => console.log('LlamaCreditos') },
        { icon: Store, label: 'LlamaCreditos de tienda', action: () => console.log('LlamaCreditos de tienda') },
        { icon: Ticket, label: 'Cupones', action: () => console.log('Cupones') },
      ]
    },
    {
      title: 'Viajes y Servicios',
      items: [
        { icon: Clock, label: 'Órdenes pasadas', action: () => console.log('Órdenes pasadas') },
        { icon: Car, label: 'Viajes pasados', action: () => console.log('Viajes pasados') },
      ]
    },
    {
      title: 'Chat de soporte',
      items: [
        { icon: MessageCircle, label: 'Soporte', action: () => console.log('Soporte') },
      ]
    },
    {
      title: 'Información',
      items: [
        { icon: Facebook, label: 'Seguir en Facebook', action: () => console.log('Facebook') },
        { icon: Instagram, label: 'Seguir en Instagram', action: () => console.log('Instagram') },
        { icon: FileText, label: 'Libro de reclamaciones', action: () => console.log('Reclamaciones') },
        { icon: Shield, label: 'Términos y condiciones', action: () => console.log('Términos') },
        { icon: LogOut, label: 'Cerrar Sesión', action: () => console.log('Cerrar Sesión'), isLogout: true },
      ]
    }
  ]

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`text-white hover:bg-white/10 transition-colors ${className}`}
        >
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0 bg-white">
        {/* Header del menú */}
        <SheetHeader className="bg-gradient-to-r from-orange-500 to-red-500 p-6 text-white">
          <div className="flex items-center space-x-4">
            <Avatar className="h-16 w-16 border-2 border-white">
              <AvatarImage src="/placeholder-avatar.jpg" alt="Fred Panaifo" />
              <AvatarFallback className="bg-white text-orange-500 text-lg font-bold">
                FP
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <SheetTitle className="text-white text-lg font-semibold">
                Fred Panaifo
              </SheetTitle>
              <p className="text-white/90 text-sm">+51929146927</p>
            </div>
          </div>
        </SheetHeader>

        {/* Contenido del menú */}
        <div className="flex-1 overflow-y-auto">
          {menuSections.map((section, sectionIndex) => (
            <div key={section.title} className="py-4">
              <h3 className="px-6 text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
                {section.title}
              </h3>
              <div className="space-y-1">
                {section.items.map((item, itemIndex) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={itemIndex}
                      onClick={() => {
                        item.action()
                        if (item.isLogout) {
                          setIsOpen(false)
                        }
                      }}
                      className={`w-full flex items-center justify-between px-6 py-3 text-left hover:bg-gray-50 transition-colors ${
                        item.isLogout ? 'text-red-600 hover:bg-red-50' : 'text-gray-700'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`h-5 w-5 ${
                          item.isLogout ? 'text-red-600' : 'text-gray-400'
                        }`} />
                        <span className="font-medium">{item.label}</span>
                      </div>
                      <ChevronRight className={`h-4 w-4 ${
                        item.isLogout ? 'text-red-400' : 'text-gray-300'
                      }`} />
                    </button>
                  )
                })}
              </div>
              {sectionIndex < menuSections.length - 1 && (
                <Separator className="mt-4" />
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 p-6">
          <button
            onClick={() => console.log('Calificar en Playstore')}
            className="w-full flex items-center justify-center space-x-2 text-orange-600 hover:text-orange-700 transition-colors mb-3"
          >
            <Star className="h-4 w-4" />
            <span className="font-medium">Califícanos en Playstore</span>
          </button>
          <p className="text-center text-xs text-gray-500">
            Llamafood v7.30
          </p>
        </div>
      </SheetContent>
    </Sheet>
  )
}