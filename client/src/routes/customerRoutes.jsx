import Cart from '../pages/Cart.jsx'
import CustomerLayout from '../components/layouts/CustomerLayout.jsx'
import Profile from '../pages/Profile.jsx'

const customerRoutes = [
  {
    path: '/customer',
    element: <CustomerLayout />,
    children: [
      { path: 'cart', element: <Cart /> },
      { path: 'profile', element: <Profile /> },
    ],
  },
]

export default customerRoutes
