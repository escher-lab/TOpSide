import { useCallback, useEffect, useRef, useState } from "react"
import { errorMessage } from "../lib/errors"

export interface Loaded<T> {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

/**
 * Runs one read-only load when the view mounts and again when `reload` is called.
 * `load` may be a new function each render; only the latest one is used.
 */
export function useLoad<T>(load: () => Promise<T>): Loaded<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    loadRef
      .current()
      .then((value) => {
        if (active) setData(value)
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
  }, [attempt])

  const reload = useCallback(() => setAttempt((count) => count + 1), [])

  return { data, error, loading, reload }
}
