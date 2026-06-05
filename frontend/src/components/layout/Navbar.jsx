import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { LogOut, User, LayoutDashboard, ShieldCheck } from 'lucide-react'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav style={{
      background: '#fff', borderBottom: '1px solid #e2e8f0',
      padding: '0 24px', height: 60,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      position: 'sticky', top: 0, zIndex: 100,
      boxShadow: '0 1px 3px rgba(0,0,0,.06)',
    }}>
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          width: 32, height: 32,
          background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
          borderRadius: 8,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <ShieldCheck size={18} color="#fff" />
        </div>
        <span style={{ fontWeight: 700, fontSize: 16, color: '#1e293b' }}>SiPelaporan</span>
      </Link>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        {user ? (
          <>
            {(user.role === 'admin' || user.role === 'super_admin') && (
              <Link to="/admin/dashboard" style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                color: '#2563eb', background: '#eff6ff',
              }}>
                <LayoutDashboard size={15} /> Dashboard
              </Link>
            )}
            {user.role === 'user' && (
              <Link to="/dashboard" style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
                color: '#2563eb', background: '#eff6ff',
              }}>
                <LayoutDashboard size={15} /> Dashboard
              </Link>
            )}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              padding: '6px 12px', borderRadius: 8, background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', background: '#2563eb',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <User size={14} color="#fff" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', lineHeight: 1.2 }}>
                  {user.nama}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', textTransform: 'capitalize' }}>
                  {user.role.replace('_', ' ')}
                </div>
              </div>
            </div>
            <button onClick={handleLogout} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: '#dc2626', background: '#fef2f2', border: 'none', cursor: 'pointer',
            }}>
              <LogOut size={15} /> Keluar
            </button>
          </>
        ) : (
          <>
            <Link to="/login" style={{
              padding: '7px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: '#475569', border: '1px solid #e2e8f0', background: '#fff',
            }}>Masuk</Link>
            <Link to="/register" style={{
              padding: '7px 18px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: '#fff', background: '#2563eb',
            }}>Daftar</Link>
          </>
        )}
      </div>
    </nav>
  )
}
