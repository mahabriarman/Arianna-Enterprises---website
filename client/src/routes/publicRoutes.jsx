import ProductList from '../pages/ProductList.jsx'
import ProductDetails from '../pages/ProductDetails.jsx'
import PublicLayout from '../components/layouts/PublicLayout.jsx'
import App from '../App.jsx'
import Login from '../pages/Login.jsx'
import Register from '../pages/Register.jsx'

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
