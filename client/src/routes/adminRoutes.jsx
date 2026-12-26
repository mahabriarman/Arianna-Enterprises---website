import AdminLayout from '../components/layouts/AdminLayout.jsx'
import AdminHome from '../pages/AdminHome.jsx'
import AdminGuard from './AdminGuard.jsx'

const adminRoutes = [
  {
    element: <AdminGuard />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
          {
            index: true,
            element: <AdminHome />,
          },
        ],
      },
    ],
  },
]

export default adminRoutes
