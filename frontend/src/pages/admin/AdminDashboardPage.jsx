import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLaporan } from '../../api/laporan'
import { getUsers } from '../../api/users'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import { FileText, Users, Clock, CheckCircle, XCircle, Loader, TrendingUp } from 'lucide-react'

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [laporan, setLaporan] = useState([])
  const [userCount, setUserCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [lRes, uRes] = await Promise.all([
          getLaporan({ limit: 100 }),
          user?.role === 'super_admin' ? getUsers({ limit: 1 }) : Promise.resolve(null),
        ])
        setLaporan(lRes.data.data.laporan)
        if (uRes) setUserCount(uRes.data.data.pagination.total)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const counts = {
    total:    laporan.length,
    menunggu: laporan.filter((l) => l.status === 'menunggu').length,
    diproses: laporan.filter((l) => l.status === 'diproses').length,
    selesai:  laporan.filter((l) => l.status === 'selesai').length,
    ditolak:  laporan.filter((l) => l.status === 'ditolak').length,
  }

  const stats = [
    { label: 'Total Laporan', value: counts.total,    icon: FileText,    color: '#2563eb', bg: '#eff6ff' },
    { label: 'Menunggu',      value: counts.menunggu, icon: Clock,       color: '#d97706', bg: '#fffbeb' },
    { label: 'Diproses',      value: counts.diproses, icon: Loader,      color: '#0891b2', bg: '#ecfeff' },
    { label: 'Selesai',       value: counts.selesai,  icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
    { label: 'Ditolak',       value: counts.ditolak,  icon: XCircle,     color: '#dc2626', bg: '#fef2f2' },
    ...(user?.role === 'super_admin' ? [{ label: 'Total User', value: userCount, icon: Users, color: '#9333ea', bg: '#fdf4ff' }] : []),
  ]

  const recent = laporan.slice(0, 8)

  if (loading) return <Spinner />

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>
          Dashboard Admin
        </h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
          Selamat datang, {user?.nama}. Berikut ringkasan laporan masuk.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 14, marginBottom: 28 }}>
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} padding="18px">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 800, color: '#1e293b' }}>{value}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Completion rate */}
      {counts.total > 0 && (
        <Card style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <TrendingUp size={18} color="#16a34a" />
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>Tingkat Penyelesaian</h3>
          </div>
          <div style={{ background: '#f1f5f9', borderRadius: 8, height: 10, overflow: 'hidden' }}>
            <div style={{
              height: '100%', borderRadius: 8,
              background: 'linear-gradient(90deg, #16a34a, #22c55e)',
              width: `${Math.round((counts.selesai / counts.total) * 100)}%`,
              transition: 'width .5s',
            }} />
          </div>
          <div style={{ fontSize: 13, color: '#64748b', marginTop: 6 }}>
            {counts.selesai} dari {counts.total} laporan selesai ({Math.round((counts.selesai / counts.total) * 100)}%)
          </div>
        </Card>
      )}

      {/* Recent laporan */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Laporan Terbaru</h2>
          <Link to="/admin/laporan" style={{ fontSize: 13, color: '#2563eb', fontWeight: 600 }}>Lihat semua →</Link>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {['Judul', 'Pelapor', 'Kategori', 'Status', 'Tanggal'].map((h) => (
                  <th key={h} style={{ padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '12px 14px' }}>
                    <Link to={`/laporan/${l.id}`} style={{ fontWeight: 600, color: '#2563eb', fontSize: 13 }}>
                      {l.judul.length > 40 ? l.judul.slice(0, 40) + '…' : l.judul}
                    </Link>
                  </td>
                  <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569' }}>{l.pelapor?.nama}</td>
                  <td style={{ padding: '12px 14px' }}><Badge type={l.kategori} /></td>
                  <td style={{ padding: '12px 14px' }}><Badge type={l.status} /></td>
                  <td style={{ padding: '12px 14px', fontSize: 12, color: '#94a3b8' }}>
                    {new Date(l.createdAt).toLocaleDateString('id-ID')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
