import StatusBadge from '../../../components/common/StatusBadge.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })
const statusStyles = {
  Pending: 'warning',
  Delivered: 'success',
  Cancelled: 'danger',
}

export function OrderDate({ date }) {
  return <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
}

export function OrderStatus({ status }) {
  return <StatusBadge status={status} variant={statusStyles[status]} />
}

export default function OrderSummary({ order }) {
  return (
    <dl className="order-summary">
      <div>
        <dt>Order ID</dt>
        <dd>{order._id}</dd>
      </div>
      <div>
        <dt>Order date</dt>
        <dd>
          <OrderDate date={order.createdAt} />
        </dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>
          <OrderStatus status={order.status} />
        </dd>
      </div>
      <div>
        <dt>Order total</dt>
        <dd>
          <ProductPrice price={order.totalAmount} />
        </dd>
      </div>
    </dl>
  )
}
