import StatusBadge from '../../../components/common/StatusBadge.jsx'
import { ProductPrice } from '../../products/components/ProductCard.jsx'

const dateFormat = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium' })
const statusStyles = {
  Pending: 'warning',
  Delivered: 'success',
  Cancelled: 'danger',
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
          <time dateTime={order.createdAt}>
            {dateFormat.format(new Date(order.createdAt))}
          </time>
        </dd>
      </div>
      <div>
        <dt>Status</dt>
        <dd>
          <StatusBadge
            status={order.status}
            variant={statusStyles[order.status]}
          />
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
