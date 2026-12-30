import Cart from '../features/cart/pages/Cart.jsx'
import CustomerLayout from '../components/layouts/CustomerLayout.jsx'
import Profile from '../features/profile/pages/Profile.jsx'
import OrderHistory from '../features/orders/pages/OrderHistory.jsx'
import OrderDetails from '../features/orders/pages/OrderDetails.jsx'
import BulkOrderRequest from '../features/bulk-orders/pages/BulkOrderRequest.jsx'

const customerRoutes = [
  {
    path: '/customer',
    element: <CustomerLayout />,
    children: [
      { path: 'cart', element: <Cart /> },
      { path: 'profile', element: <Profile /> },
      { path: 'orders', element: <OrderHistory /> },
      { path: 'orders/:orderId', element: <OrderDetails /> },
      { path: 'bulk-orders', element: <BulkOrderRequest /> },
    ],
  },
]

export default customerRoutes
