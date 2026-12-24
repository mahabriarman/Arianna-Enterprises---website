import { Outlet } from 'react-router-dom'

function CustomerLayout() {
  return (
    <div className="customer-layout">
      <Outlet />
    </div>
  )
}

export default CustomerLayout
