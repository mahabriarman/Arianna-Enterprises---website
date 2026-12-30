import ProductList from '../features/products/pages/ProductList.jsx'
import ProductDetails from '../features/products/pages/ProductDetails.jsx'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import App from '../App.jsx'
import Login from '../features/auth/pages/Login.jsx'
import Register from '../features/auth/pages/Register.jsx'

const publicRoutes = [
  {
    element: <PublicLayout />,
    children: [
      { path: 'products', element: <ProductList /> },
      { path: 'products/:id', element: <ProductDetails /> },
      {
        index: true,
        element: <App />,
      },
      {
        path: 'login',
        element: <Login />,
      },
      {
        path: 'register',
        element: <Register />,
      },
    ],
  },
]

export default publicRoutes
