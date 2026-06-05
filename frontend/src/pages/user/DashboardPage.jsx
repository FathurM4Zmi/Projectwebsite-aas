import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLaporan } from '../../api/laporan'
import { useAuth } from '../../context/AuthContext'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import Button from '../../components/ui/Button'
import { FileText, PlusCircle, Clock, CheckCircle, XCircle, Loader } from 'lucide-react'

export default function DashboardPage() {
  const { user } = useAuth()
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLaporan({ limit: 100 })
      .then((res) => setLaporan(res.data.data.laporan))
      .catch(console.error)
      .finally(() => setLoading(false))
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
    { label: 'Diproses',      value: counts.diproses, icon: Loader,      color: '#2563eb', bg: '#eff6ff' },
    { label: 'Selesai',       value: counts.selesai,  icon: CheckCircle, color: '#16a34a', bg: '#f0fdf4' },
  ]

  const recent = laporan.slice(0, 5)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>
            Selamat datang, {user?.nama} 👋
          </h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Pantau dan kelola laporan Anda di sini.
          </p>
        </div>
        <Link to="/laporan/buat">
          <Button>
            <PlusCircle size={15} /> Buat Laporan
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 28 }}>
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} padding="20px">
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={20} color={color} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>{value}</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>{label}</div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Recent */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e293b' }}>Laporan Terbaru</h2>
          <Link to="/laporan" style={{ fontSize: 13, color: '#2563eb', fontWeight: 600 }}>Lihat semua →</Link>
        </div>

        {loading ? <Spinner /> : recent.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8' }}>
            <FileText size={40} style={{ marginBottom: 12, opacity: .4 }} />
            <p>Belum ada laporan. <Link to="/laporan/buat" style={{ color: '#2563eb' }}>Buat laporan pertama Anda.</Link></p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {recent.map((l) => (
              <Link key={l.id} to={`/laporan/${l.id}`} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 0', borderBottom: '1px solid #f1f5f9',
                color: 'inherit',
              }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 14, marginBottom: 2,
                    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {l.judul}
                  </div>
                  <div style={{ fontSize: 12, color: '#94a3b8' }}>
                    {new Date(l.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {l.lokasi && ` · ${l.lokasi}`}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginLeft: 12 }}>
                  <Badge type={l.kategori} />
                  <Badge type={l.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
