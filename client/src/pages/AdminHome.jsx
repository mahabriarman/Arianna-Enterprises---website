import { Link } from 'react-router-dom'
const AdminHome = () => {
  return (
    <main>
      <h1>Admin Dashboard</h1>
      <p>Welcome to the admin dashboard.</p>
      <Link to="/admin/products">Products</Link>
    </main>
  )
}

export default AdminHome
