// PWA utility functions

export interface PWACapabilities {
  isOnline: boolean
  isInstalled: boolean
  hasServiceWorker: boolean
  canInstall: boolean
}

export function getPWACapabilities(): PWACapabilities {
  return {
    isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    isInstalled: typeof window !== "undefined" ? window.matchMedia("(display-mode: standalone)").matches : false,
    hasServiceWorker: typeof navigator !== "undefined" && "serviceWorker" in navigator,
    canInstall: typeof window !== "undefined" && "BeforeInstallPromptEvent" in window,
  }
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!("Notification" in window)) {
    return "denied"
  }

  if (Notification.permission === "granted") {
    return "granted"
  }

  if (Notification.permission === "denied") {
    return "denied"
  }

  const permission = await Notification.requestPermission()
  return permission
}

export function showNotification(title: string, options?: NotificationOptions) {
  if (Notification.permission === "granted") {
    new Notification(title, {
      icon: "/icon-192x192.png",
      badge: "/icon-192x192.png",
      ...options,
    })
  }
}

export async function registerBackgroundSync(tag: string): Promise<void> {
  if ("serviceWorker" in navigator && "sync" in window.ServiceWorkerRegistration.prototype) {
    const registration = await navigator.serviceWorker.ready
    await registration.sync.register(tag)
  }
}

// Cache management utilities
export async function clearAppCache(): Promise<void> {
  if ("caches" in window) {
    const cacheNames = await caches.keys()
    await Promise.all(cacheNames.map((name) => caches.delete(name)))
  }
}

export async function getCacheSize(): Promise<number> {
  if (!("caches" in window)) return 0

  let totalSize = 0
  const cacheNames = await caches.keys()

  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName)
    const requests = await cache.keys()

    for (const request of requests) {
      const response = await cache.match(request)
      if (response) {
        const blob = await response.blob()
        totalSize += blob.size
      }
    }
  }

  return totalSize
}
