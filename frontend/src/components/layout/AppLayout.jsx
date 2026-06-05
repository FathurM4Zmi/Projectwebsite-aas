import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'
import ChatWidget from '../chat/ChatWidget'
import { useAuth } from '../../context/AuthContext'

export default function AppLayout() {
  const { user } = useAuth()

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ display: 'flex', flex: 1 }}>
        <Sidebar />
        <main style={{ flex: 1, padding: 24, minWidth: 0 }}>
          <Outlet />
        </main>
      </div>
      {/* Chat widget hanya untuk user biasa */}
      {user?.role === 'user' && <ChatWidget />}
    </div>
  )
}
