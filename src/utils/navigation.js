import { useSyncExternalStore } from 'react'

const listeners = new Set()

function subscribe(callback) {
  listeners.add(callback)
  window.addEventListener('popstate', callback)
  return () => {
    listeners.delete(callback)
    window.removeEventListener('popstate', callback)
  }
}

const snapshot = () => window.location.pathname + window.location.search

export function navigate(to, { replace = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
  listeners.forEach((l) => l())
  window.scrollTo(0, 0)
}

export function useLocation() {
  const value = useSyncExternalStore(subscribe, snapshot)
  const [pathname, query = ''] = value.split('?')
  return { pathname, search: query ? `?${query}` : '' }
}