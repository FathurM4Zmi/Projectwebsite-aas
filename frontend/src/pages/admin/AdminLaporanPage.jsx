import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getLaporan, updateStatus } from '../../api/laporan'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import { Select } from '../../components/ui/Input'
import Modal from '../../components/ui/Modal'
import { toast } from 'sonner'
import { Search, RefreshCw } from 'lucide-react'

export default function AdminLaporanPage() {
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: '', kategori: '', search: '' })
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 })
  const [statusModal, setStatusModal] = useState(null) // { laporan }
  const [newStatus, setNewStatus] = useState('')
  const [catatan, setCatatan] = useState('')
  const [updating, setUpdating] = useState(false)

  const fetchLaporan = async (page = 1) => {
    setLoading(true)
    try {
      const params = { page, limit: 15, ...filter }
      Object.keys(params).forEach((k) => !params[k] && delete params[k])
      const res = await getLaporan(params)
      setLaporan(res.data.data.laporan)
      setPagination(res.data.data.pagination)
    } catch {
      toast.error('Gagal memuat laporan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLaporan() }, [filter])

  const openStatusModal = (l) => {
    setStatusModal(l)
    setNewStatus(l.status)
    setCatatan(l.catatan_admin || '')
  }

  const handleUpdateStatus = async () => {
    setUpdating(true)
    try {
      await updateStatus(statusModal.id, { status: newStatus, catatan_admin: catatan })
      toast.success('Status diperbarui')
      setStatusModal(null)
      fetchLaporan(pagination.page)
    } catch {
      toast.error('Gagal memperbarui status')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Manajemen Laporan</h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
          Total {pagination.total || 0} laporan
        </p>
      </div>

      {/* Filter */}
      <Card padding="14px" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              placeholder="Cari judul / deskripsi..."
              value={filter.search}
              onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
              style={{ padding: '8px 12px 8px 32px', borderRadius: 8, fontSize: 13, border: '1px solid #e2e8f0', outline: 'none', width: '100%' }}
            />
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
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>Tidak ada laporan.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 700 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Judul', 'Pelapor', 'Kategori', 'Status', 'Tanggal', 'Aksi'].map((h) => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {laporan.map((l) => (
                  <tr key={l.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13, maxWidth: 240, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.judul}</div>
                      {l.lokasi && <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>{l.lokasi}</div>}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569' }}>{l.pelapor?.nama}</td>
                    <td style={{ padding: '12px 14px' }}><Badge type={l.kategori} /></td>
                    <td style={{ padding: '12px 14px' }}><Badge type={l.status} /></td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#94a3b8' }}>
                      {new Date(l.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Link to={`/laporan/${l.id}`}>
                          <Button variant="ghost" size="sm">Detail</Button>
                        </Link>
                        <Button variant="secondary" size="sm" onClick={() => openStatusModal(l)}>
                          <RefreshCw size={13} /> Status
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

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

      {/* Status Modal */}
      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title="Update Status Laporan">
        {statusModal && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 12, background: '#f8fafc', borderRadius: 8, fontSize: 13, color: '#475569' }}>
              <strong>{statusModal.judul}</strong>
            </div>
            <Select label="Status Baru" value={newStatus} onChange={(e) => setNewStatus(e.target.value)}>
              <option value="menunggu">Menunggu</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
              <option value="ditolak">Ditolak</option>
            </Select>
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Catatan Admin</label>
              <textarea
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                rows={3}
                placeholder="Tambahkan catatan untuk pelapor (opsional)"
                style={{ width: '100%', padding: '9px 12px', borderRadius: 8, fontSize: 13, border: '1px solid #e2e8f0', outline: 'none', resize: 'vertical' }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <Button variant="secondary" onClick={() => setStatusModal(null)}>Batal</Button>
              <Button onClick={handleUpdateStatus} loading={updating}>Simpan</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
