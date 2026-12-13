import { createContext, useContext, useMemo, type ReactNode } from 'react'

type Address = { pathname: string; search?: string }
const Navigation = createContext<Address | null>(null)

// Keep each server render independent. The shell supplies the same address
// to the header, route and footer when navigating in the browser.
export function NavigationProvider({ pathname, search = '', children }: Address & { children: ReactNode }) {
  const value = useMemo(() => ({ pathname, search }), [pathname, search])
  return <Navigation.Provider value={value}>{children}</Navigation.Provider>
}

export function usePathname() {
  const path = useContext(Navigation)?.pathname ?? (typeof location === 'undefined' ? '/' : location.pathname)
  return path.replace(/\/$/, '') || '/'
}

export function useSearchParams() {
  const search = useContext(Navigation)?.search ?? (typeof location === 'undefined' ? '' : location.search)
  return useMemo(() => new URLSearchParams(search), [search])
}

const router = {
  push(path: string) {
    window.dispatchEvent(new CustomEvent('world:travel', { detail: path }))
  },
  back() { window.history.back() },
  forward() { window.history.forward() },
}

export function useRouter() {
  return router
}

export class RouteSignal extends Error {
  readonly destination?: string
  constructor(destination?: string) {
    super(destination ? 'Redirect to ' + destination : 'Page not found')
    this.destination = destination
  }
}

export function notFound(): never {
  throw new RouteSignal()
}

export function redirect(path: string): never {
  throw new RouteSignal(path)
}

export const permanentRedirect = redirect
