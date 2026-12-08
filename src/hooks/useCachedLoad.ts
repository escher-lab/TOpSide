import { useCallback, useEffect, useRef, useState } from "react"
import { errorMessage } from "../lib/errors"
import type { Loaded } from "./useLoad"

interface CacheEntry {
  version: number
  value: unknown
}

const cache = new Map<string, CacheEntry>()

/** Drops every cached result. Used by tests and by a full data reset. */
export function clearLoadCache(): void {
  cache.clear()
}

/**
 * Like `useLoad`, but a result for the same key and version is reused when the
 * view remounts. Bump `version` (the app's data version) to fetch again.
 */
export function useCachedLoad<T>(
  key: string,
  version: number,
  load: () => Promise<T>,
): Loaded<T> {
  const hit = cache.get(key)
  const initial = hit && hit.version === version ? (hit.value as T) : null
  const [data, setData] = useState<T | null>(initial)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(initial === null)
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    const cached = cache.get(key)
    if (cached && cached.version === version && attempt === 0) {
      setData(cached.value as T)
      setError(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError(null)
    loadRef
      .current()
      .then((value) => {
        if (!active) return
        cache.set(key, { version, value })
        setData(value)
      })
      .catch((reason: unknown) => {
        if (active) setError(errorMessage(reason))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [key, version, attempt])

  const reload = useCallback(() => {
    cache.delete(key)
    setAttempt((count) => count + 1)
  }, [key])

  return { data, error, loading, reload }
}
