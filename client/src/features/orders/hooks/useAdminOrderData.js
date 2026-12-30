import { useEffect, useState } from 'react'
import apiClient from '../../../lib/apiClient.js'

export default function useAdminOrderData(path) {
  const [result, setResult] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    apiClient.get('/admin/orders' + path, { signal }).then(
      ({ data }) => {
        if (!signal.aborted)
          setResult({ path, data: data.data, statuses: data.data.statuses })
      },
      (error) => {
        if (!signal.aborted) {
          setResult((previous) => ({
            path,
            error,
            statuses: previous?.statuses,
          }))
        }
      },
    )
    return () => controller.abort()
  }, [path])

  return result?.path === path ? result : { statuses: result?.statuses }
}
