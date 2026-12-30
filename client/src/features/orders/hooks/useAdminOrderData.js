import { useEffect, useState } from 'react'
import apiClient from '../../../lib/apiClient.js'

export default function useAdminOrderData(path) {
  const [result, setResult] = useState(null)
  const [revision, setRevision] = useState(0)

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
  }, [path, revision])

  const current =
    result?.path === path ? result : { statuses: result?.statuses }
  return {
    ...current,
    refresh: () => setRevision((value) => value + 1),
    applyStatus: ({ order, allowedStatuses }) =>
      setResult((previous) =>
        previous?.path === path && previous.data?.order
          ? {
              ...previous,
              data: {
                ...previous.data,
                allowedStatuses,
                order: { ...previous.data.order, ...order },
              },
            }
          : previous,
      ),
  }
}
