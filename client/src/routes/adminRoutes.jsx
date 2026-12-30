import NotFoundPage from '../pages/NotFoundPage.jsx'
import ProductList from '../features/products/admin/ProductList.jsx'
import AddProduct from '../features/products/admin/AddProduct.jsx'
import EditProduct from '../features/products/admin/EditProduct.jsx'
import AdminLayout from '../components/layouts/AdminLayout.jsx'
import AdminHome from '../features/dashboard/AdminHome.jsx'
import AdminGuard from '../features/auth/guards/AdminGuard.jsx'
import AdminOrderList from '../features/orders/admin/AdminOrderList.jsx'
import AdminOrderDetails from '../features/orders/admin/AdminOrderDetails.jsx'
import AdminBulkOrders from '../features/bulk-orders/admin/AdminBulkOrders.jsx'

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
          { path: 'orders', element: <AdminOrderList /> },
          { path: 'orders/:orderId', element: <AdminOrderDetails /> },
          { path: 'bulk-orders', element: <AdminBulkOrders /> },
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
