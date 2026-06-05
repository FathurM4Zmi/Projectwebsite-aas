import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../api/axios'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Spinner from '../../components/ui/Spinner'
import { Select } from '../../components/ui/Input'
import { Search, MapPin, Calendar, User, FileText } from 'lucide-react'

export default function LaporanPublikPage() {
  const [laporan, setLaporan] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState({ status: '', kategori: '', search: '' })
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 })

  const fetchLaporan = async (page = 1) => {
    setLoading(true)
    try {
      const params = { page, limit: 12, ...filter }
      Object.keys(params).forEach((k) => !params[k] && delete params[k])
      // Endpoint publik — semua laporan
      const res = await api.get('/laporan/semua', { params })
      setLaporan(res.data.data.laporan)
      setPagination(res.data.data.pagination)
    } catch {
      setLaporan([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchLaporan() }, [filter])

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Laporan Masyarakat</h1>
        <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
          Semua laporan yang telah diajukan — total {pagination.total || 0} laporan
        </p>
      </div>

      {/* Filter */}
      <Card padding="14px" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
            <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
            <input
              placeholder="Cari laporan..."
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

      {loading ? <Spinner /> : laporan.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 24px', color: '#94a3b8' }}>
          <FileText size={48} style={{ marginBottom: 12, opacity: .3 }} />
          <p>Tidak ada laporan ditemukan.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
          {laporan.map((l) => (
            <Link key={l.id} to={`/laporan/${l.id}`} style={{ textDecoration: 'none' }}>
              <Card padding="0" style={{ overflow: 'hidden', transition: 'box-shadow .15s', cursor: 'pointer' }}>
                {/* Gambar thumbnail */}
                {l.gambar?.length > 0 ? (
                  <img
                    src={`/uploads/${l.gambar[0]}`}
                    alt=""
                    style={{ width: '100%', height: 160, objectFit: 'cover' }}
                  />
                ) : (
                  <div style={{
                    width: '100%', height: 100,
                    background: 'linear-gradient(135deg, #eff6ff, #dbeafe)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <FileText size={32} color="#93c5fd" />
                  </div>
                )}

                <div style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                    <Badge type={l.status} />
                    <Badge type={l.kategori} />
                  </div>

                  <h3 style={{
                    fontSize: 14, fontWeight: 700, color: '#1e293b', marginBottom: 8,
                    overflow: 'hidden', display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  }}>
                    {l.judul}
                  </h3>

                  <p style={{
                    fontSize: 12, color: '#64748b', lineHeight: 1.5, marginBottom: 10,
                    overflow: 'hidden', display: '-webkit-box',
                    WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  }}>
                    {l.deskripsi}
                  </p>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 11, color: '#94a3b8' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <User size={11} /> {l.pelapor?.nama}
                    </span>
                    {l.lokasi && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <MapPin size={11} /> {l.lokasi}
                      </span>
                    )}
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={11} />
                      {new Date(l.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
            <button key={p} onClick={() => fetchLaporan(p)} style={{
              width: 36, height: 36, borderRadius: 8, border: '1px solid #e2e8f0',
              background: p === pagination.page ? '#2563eb' : '#fff',
              color: p === pagination.page ? '#fff' : '#475569',
              fontWeight: 600, fontSize: 13, cursor: 'pointer',
            }}>{p}</button>
          ))}
        </div>
      )}
    </div>
  )
}
