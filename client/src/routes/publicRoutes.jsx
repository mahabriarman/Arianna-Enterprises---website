import PublicLayout from '../components/layouts/PublicLayout.jsx'
import App from '../App.jsx'
import Login from '../pages/Login.jsx'
import Register from '../pages/Register.jsx'

const publicRoutes = [
  {
    element: <PublicLayout />,
    children: [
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
