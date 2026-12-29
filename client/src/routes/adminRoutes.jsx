import NotFoundPage from '../pages/NotFoundPage.jsx'
import ProductList from '../pages/admin/ProductList.jsx'
import AddProduct from '../pages/admin/AddProduct.jsx'
import EditProduct from '../pages/admin/EditProduct.jsx'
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
          { path: '*', element: <NotFoundPage /> },
          { path: 'products', element: <ProductList /> },
          { path: 'products/add', element: <AddProduct /> },
          { path: 'products/edit/:id', element: <EditProduct /> },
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
