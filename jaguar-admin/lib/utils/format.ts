export const formatCurrency = (amount: number): string => {
  return `S/ ${amount.toFixed(2)}`
}

export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date
  return dateObj.toLocaleDateString("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

export const formatDateTime = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date
  return dateObj.toLocaleString("es-PE", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export const formatTime = (time: string): string => {
  return time // Already in HH:mm format
}

export const isRestaurantOpen = (schedule: any): boolean => {
  const now = new Date()
  const currentDay = now
    .toLocaleDateString("es-PE", {
      weekday: "long",
      timeZone: "America/Lima",
    })
    .toLowerCase()

  const daySchedule = schedule[currentDay]
  if (!daySchedule || !daySchedule.enabled) return false

  const currentTime = now.toLocaleTimeString("es-PE", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Lima",
  })

  return currentTime >= daySchedule.open && currentTime <= daySchedule.close
}
