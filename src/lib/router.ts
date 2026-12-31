import { useSyncExternalStore } from 'react'

export type AppRoute = '/' | '/certifications'

const ROUTE_CHANGE_EVENT = 'aethrix:routechange'

export function normalizePathname(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/'
  if (clean === '/certifications') return '/certifications'
  return '/'
}

export function getCurrentRoute(): AppRoute {
  if (typeof window === 'undefined') return '/'
  return normalizePathname(window.location.pathname)
}

export function navigateTo(path: string): void {
  if (typeof window === 'undefined') return
  const nextUrl = new URL(path, window.location.origin)
  const target = `${nextUrl.pathname}${nextUrl.hash}`
  const current = `${window.location.pathname}${window.location.hash}`
  if (target !== current) {
    window.history.pushState(null, '', target)
  }
  window.dispatchEvent(new Event(ROUTE_CHANGE_EVENT))
}

function subscribeToRoute(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener('popstate', callback)
  window.addEventListener(ROUTE_CHANGE_EVENT, callback)
  return () => {
    window.removeEventListener('popstate', callback)
    window.removeEventListener(ROUTE_CHANGE_EVENT, callback)
  }
}

export function useAppRoute(): AppRoute {
  return useSyncExternalStore(subscribeToRoute, getCurrentRoute, () => '/')
}
