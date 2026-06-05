import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLaporan, deleteLaporan } from '../../api/laporan'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import { Select } from '../../components/ui/Input'
import { toast } from 'sonner'
import { PlusCircle, Trash2, Search } from 'lucide-react'

export default function LaporanListPage() {
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: '', kategori: '', search: '' })
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 })

  const fetchLaporan = async (page = 1) => {
    setLoading(true)
    try {
      const params = { page, limit: 10, ...filter }
      Object.keys(params).forEach((k) => !params[k] && delete params[k])
      const res = await getLaporan(params)
      setLaporan(res.data.data.laporan)
      setPagination(res.data.data.pagination)
    } catch (err) {
      toast.error('Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLaporan() }, [filter])

  const handleDelete = async (id) => {
    if (!confirm('Hapus laporan ini?')) return
    try {
      await deleteLaporan(id)
      toast.success('Laporan dihapus')
      fetchLaporan()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus')
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Laporan Saya</h1>
        <Link to="/laporan/buat"><Button><PlusCircle size={15} /> Buat Laporan</Button></Link>
      </div>

      {/* Filter */}
      <Card padding="16px" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 180 }}>
            <div style={{ position: 'relative' }}>
              <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                placeholder="Cari laporan..."
                value={filter.search}
                onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
                style={{
                  padding: '8px 12px 8px 32px', borderRadius: 8, fontSize: 13,
                  border: '1px solid #e2e8f0', outline: 'none', width: '100%',
                }}
              />
            </div>
          </div>
          <div style={{ minWidth: 140 }}>
            <Select value={filter.status} onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}>
              <option value="">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
              <option value="ditolak">Ditolak</option>
            </Select>
          </div>
          <div style={{ minWidth: 140 }}>
            <Select value={filter.kategori} onChange={(e) => setFilter((f) => ({ ...f, kategori: e.target.value }))}>
              <option value="">Semua Kategori</option>
              <option value="infrastruktur">Infrastruktur</option>
              <option value="lingkungan">Lingkungan</option>
              <option value="keamanan">Keamanan</option>
              <option value="sosial">Sosial</option>
              <option value="lainnya">Lainnya</option>
            </Select>
          </div>
        </div>
      </Card>

      <Card padding="0">
        {loading ? <Spinner /> : laporan.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>
            <p>Tidak ada laporan ditemukan.</p>
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                {['Judul', 'Kategori', 'Status', 'Tanggal', 'Aksi'].map((h) => (
                  <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {laporan.map((l) => (
                <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13, maxWidth: 280, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.judul}</div>
                    {l.lokasi && <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{l.lokasi}</div>}
                  </td>
                  <td style={{ padding: '14px 16px' }}><Badge type={l.kategori} /></td>
                  <td style={{ padding: '14px 16px' }}><Badge type={l.status} /></td>
                  <td style={{ padding: '14px 16px', fontSize: 12, color: '#64748b' }}>
                    {new Date(l.createdAt).toLocaleDateString('id-ID')}
                  </td>
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Link to={`/laporan/${l.id}`}>
                        <Button variant="ghost" size="sm">Detail</Button>
                      </Link>
                      {l.status === 'menunggu' && (
                        <Button variant="danger" size="sm" onClick={() => handleDelete(l.id)}>
                          <Trash2 size={13} />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, padding: 16 }}>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
              <button key={p} onClick={() => fetchLaporan(p)} style={{
                width: 32, height: 32, borderRadius: 6, border: '1px solid #e2e8f0',
                background: p === pagination.page ? '#2563eb' : '#fff',
                color: p === pagination.page ? '#fff' : '#475569',
                fontWeight: 600, fontSize: 13, cursor: 'pointer',
              }}>{p}</button>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
