import { createBrowserRouter } from 'react-router-dom'
import RootRoute from '../components/layouts/RootRoute.jsx'
import RouteErrorPage from '../pages/RouteErrorPage.jsx'
import NotFoundPage from '../pages/NotFoundPage.jsx'
import publicRoutes from '../routes/publicRoutes.jsx'
import customerRoutes from '../routes/customerRoutes.jsx'
import adminRoutes from '../routes/adminRoutes.jsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <RootRoute />,
    errorElement: <RouteErrorPage />,
    children: [
      ...publicRoutes,
      ...customerRoutes,
      ...adminRoutes,
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
])

export default router
