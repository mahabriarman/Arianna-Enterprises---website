import CustomerLayout from '../components/layouts/CustomerLayout.jsx'
import Profile from '../pages/Profile.jsx'

const customerRoutes = [
  {
    path: '/customer',
    element: <CustomerLayout />,
    children: [{ path: 'profile', element: <Profile /> }],
  },
]

export default customerRoutes
