import { useEffect, useState } from 'react'
import { getOrder, getOrders } from '../services/orderService.js'

export default function useOrders(id) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const request = id ? getOrder(id, signal) : getOrders(signal)
    request.then(
      (data) => {
        if (!signal.aborted) setResult({ id, data })
      },
      (error) => {
        if (!signal.aborted) setResult({ id, error })
      },
    )
    return () => controller.abort()
  }, [id])

  return result && result.id === id ? result : {}
}
