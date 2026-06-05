import { NavLink } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import {
  LayoutDashboard, FileText, PlusCircle, Users, MessageCircle, Globe,
} from 'lucide-react'

const userLinks = [
  { to: '/dashboard',       icon: LayoutDashboard, label: 'Dashboard'        },
  { to: '/laporan',         icon: FileText,        label: 'Laporan Saya'     },
  { to: '/laporan/semua',   icon: Globe,           label: 'Laporan Publik'   },
  { to: '/laporan/buat',    icon: PlusCircle,      label: 'Buat Laporan'     },
]

const adminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard'        },
  { to: '/admin/laporan',   icon: FileText,        label: 'Semua Laporan'    },
  { to: '/admin/chat',      icon: MessageCircle,   label: 'Pesan Masuk'      },
]

const superAdminLinks = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard'        },
  { to: '/admin/laporan',   icon: FileText,        label: 'Semua Laporan'    },
  { to: '/admin/chat',      icon: MessageCircle,   label: 'Pesan Masuk'      },
  { to: '/admin/users',     icon: Users,           label: 'Manajemen User'   },
]

export default function Sidebar() {
  const { user } = useAuth()
  const { socket } = useSocket()

  const links =
    user?.role === 'super_admin' ? superAdminLinks :
    user?.role === 'admin' ? adminLinks : userLinks

  return (
    <aside style={{
      width: 220, minHeight: 'calc(100vh - 60px)',
      background: '#fff', borderRight: '1px solid #e2e8f0',
      padding: '16px 12px', flexShrink: 0,
    }}>
      <div style={{ marginBottom: 8 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 1, padding: '0 8px' }}>
          Menu
        </span>
      </div>
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to.endsWith('dashboard')}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '9px 12px', borderRadius: 8, fontSize: 13, fontWeight: 600,
              color: isActive ? '#2563eb' : '#475569',
              background: isActive ? '#eff6ff' : 'transparent',
              transition: 'all .15s',
            })}
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
