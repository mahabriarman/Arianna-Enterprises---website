import { useEffect, useState } from 'react'
import Alert from '../../../components/common/Alert.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import StatusBadge from '../../../components/common/StatusBadge.jsx'
import Table from '../../../components/common/Table.jsx'
import { OrderDate } from '../../orders/components/OrderSummary.jsx'
import { getBulkOrders } from '../services/bulkOrderService.js'
import '../styles/BulkOrders.css'

const columns = [
  { key: '_id', header: 'Request ID' },
  { key: 'name', header: 'Customer' },
  { key: 'email', header: 'Email' },
  { key: 'phone', header: 'Phone' },
  { key: 'productDetails', header: 'Product' },
  { key: 'quantity', header: 'Quantity' },
  {
    key: 'sizeRequirements',
    header: 'Sizes',
    render: ({ sizeRequirements }) => sizeRequirements || '—',
  },
  {
    key: 'colourRequirements',
    header: 'Colours',
    render: ({ colourRequirements }) => colourRequirements || '—',
  },
  {
    key: 'createdAt',
    header: 'Date',
    render: ({ createdAt }) =>
      createdAt ? <OrderDate date={createdAt} /> : '—',
  },
  {
    key: 'status',
    header: 'Status',
    render: ({ status }) => <StatusBadge status={status} />,
  },
]

export default function AdminBulkOrders() {
  const [result, setResult] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    getBulkOrders(signal).then(
      (requests) => {
        if (!signal.aborted) setResult({ requests })
      },
      (error) => {
        if (!signal.aborted) setResult({ error })
      },
    )
    return () => controller.abort()
  }, [])

  return <BulkOrderRequests {...result} />
}

export function BulkOrderRequests({ requests, error }) {
  return (
    <main className="container bulk-orders-page">
      <PageHeader title="Bulk Orders" />
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!requests && !error && (
        <LoadingSpinner label="Loading bulk order requests…" />
      )}
      {requests?.length === 0 && (
        <EmptyState
          title="No bulk requests yet"
          description="Customer bulk order enquiries will appear here."
        />
      )}
      {!!requests?.length && (
        <Table
          columns={columns}
          data={requests}
          rowKey="_id"
          className="bulk-order-table"
        />
      )}
    </main>
  )
}
