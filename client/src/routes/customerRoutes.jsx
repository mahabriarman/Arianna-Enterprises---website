import Cart from '../features/cart/pages/Cart.jsx'
import CustomerLayout from '../components/layouts/CustomerLayout.jsx'
import Profile from '../features/profile/pages/Profile.jsx'
import OrderHistory from '../features/orders/pages/OrderHistory.jsx'
import OrderDetails from '../features/orders/pages/OrderDetails.jsx'

const customerRoutes = [
  {
    path: '/customer',
    element: <CustomerLayout />,
    children: [
      { path: 'cart', element: <Cart /> },
      { path: 'profile', element: <Profile /> },
      { path: 'orders', element: <OrderHistory /> },
      { path: 'orders/:orderId', element: <OrderDetails /> },
    ],
  },
]

export default customerRoutes
