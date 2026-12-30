import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Alert from '../../../components/common/Alert.jsx'
import Button from '../../../components/common/Button.jsx'
import EmptyState from '../../../components/common/EmptyState.jsx'
import LoadingSpinner from '../../../components/common/LoadingSpinner.jsx'
import PageHeader from '../../../components/common/PageHeader.jsx'
import SearchInput from '../../../components/common/SearchInput.jsx'
import Select from '../../../components/common/Select.jsx'
import Table from '../../../components/common/Table.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'
import { OrderDate, OrderStatus } from '../components/OrderSummary.jsx'
import useAdminOrderData from '../hooks/useAdminOrderData.js'
import '../styles/Orders.css'
import './AdminOrders.css'

const emptyFilters = { search: '', status: '' }

export default function AdminOrderList() {
  const { state } = useLocation()
  const [filters, setFilters] = useState(state?.orderFilters ?? emptyFilters)
  const [draft, setDraft] = useState(filters)
  const query = new URLSearchParams(
    Object.entries(filters).filter(([, value]) => value),
  )
  const {
    data,
    error,
    statuses = [],
  } = useAdminOrderData(query.size ? '?' + query : '')
  const orders = data?.orders
  const hasFilters = Boolean(query.size)

  function applyFilters(event) {
    event.preventDefault()
    setFilters({ search: draft.search.trim(), status: draft.status })
  }

  function clearFilters() {
    setDraft(emptyFilters)
    setFilters(emptyFilters)
  }

  const columns = [
    { key: '_id', header: 'Order ID' },
    {
      key: 'name',
      header: 'Customer',
      render: ({ customer }) => customer?.name ?? 'Unavailable customer',
    },
    {
      key: 'email',
      header: 'Email',
      render: ({ customer }) => customer?.email ?? '—',
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: ({ createdAt }) => <OrderDate date={createdAt} />,
    },
    {
      key: 'totalAmount',
      header: 'Total',
      render: ({ totalAmount }) => <ProductPrice price={totalAmount} />,
    },
    {
      key: 'status',
      header: 'Status',
      render: ({ status }) => <OrderStatus status={status} />,
    },
    {
      key: 'details',
      header: 'Details',
      render: ({ _id }) => (
        <Link
          className="common-button common-button--secondary"
          to={'/admin/orders/' + _id}
          state={{ orderFilters: filters }}
          aria-label={'View details for order ' + _id}
        >
          View Details
        </Link>
      ),
    },
  ]

  return (
    <main className="container orders-page">
      <PageHeader title="Orders" />
      <form className="admin-order-filters" onSubmit={applyFilters}>
        <SearchInput
          label="Order ID or customer email"
          value={draft.search}
          maxLength={254}
          onChange={(event) =>
            setDraft({ ...draft, search: event.target.value })
          }
        />
        <Select
          label="Status"
          name="status"
          placeholder="All statuses"
          value={draft.status}
          options={statuses.map((status) => ({ value: status, label: status }))}
          onChange={(event) =>
            setDraft({ ...draft, status: event.target.value })
          }
        />
        <div className="admin-order-actions">
          <Button type="submit">Apply Filters</Button>
          <Button
            variant="secondary"
            onClick={clearFilters}
            disabled={!hasFilters && !draft.search && !draft.status}
          >
            Clear Filters
          </Button>
        </div>
      </form>
      {error && <Alert variant="danger">{error.message}</Alert>}
      {!data && !error && <LoadingSpinner label="Loading orders…" />}
      {orders && (
        <p className="admin-order-count" role="status">
          {orders.length} {orders.length === 1 ? 'order' : 'orders'} found
        </p>
      )}
      {orders?.length === 0 && (
        <EmptyState
          title={hasFilters ? 'No matching orders' : 'No orders yet'}
          description={
            hasFilters
              ? 'Try a different search or clear the filters.'
              : 'Customer orders will appear here when they are placed.'
          }
        />
      )}
      {!!orders?.length && (
        <Table
          columns={columns}
          data={orders}
          rowKey="_id"
          className="admin-order-table"
        />
      )}
    </main>
  )
}
