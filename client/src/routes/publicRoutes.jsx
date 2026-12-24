import PublicLayout from '../components/layouts/PublicLayout.jsx'
import App from '../App.jsx'

const publicRoutes = [
  {
    element: <PublicLayout />,
    children: [
      {
        index: true,
        element: <App />,
      },
    ],
  },
]

export default publicRoutes
