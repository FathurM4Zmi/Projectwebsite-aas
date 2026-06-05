import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { getLaporanById, updateStatus } from '../../api/laporan'
import { getKomentar, createKomentar, deleteKomentar } from '../../api/komentar'
import { useAuth } from '../../context/AuthContext'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Spinner from '../../components/ui/Spinner'
import MapPicker from '../../components/ui/MapPicker'
import { Select } from '../../components/ui/Input'
import { toast } from 'sonner'
import { ArrowLeft, Send, Trash2, MapPin, Calendar, User, Lock, AlertCircle } from 'lucide-react'

export default function DetailLaporanPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [laporan, setLaporan] = useState(null)   // null = loading, undefined = error
  const [komentar, setKomentar] = useState([])
  const [loading, setLoading] = useState(true)
  const [isiKomentar, setIsiKomentar] = useState('')
  const [isInternal, setIsInternal] = useState(false)
  const [sendingKomentar, setSendingKomentar] = useState(false)
  const [newStatus, setNewStatus] = useState('')
  const [catatanAdmin, setCatatanAdmin] = useState('')
  const [updatingStatus, setUpdatingStatus] = useState(false)

  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin'

  const fetchData = async () => {
    try {
      const [lRes, kRes] = await Promise.all([
        getLaporanById(id),
        getKomentar(id),
      ])
      const laporanData = lRes.data.data.laporan
      setLaporan(laporanData)
      setKomentar(kRes.data.data.komentar || [])
      setNewStatus(laporanData.status)
      setCatatanAdmin(laporanData.catatan_admin || '')
    } catch (err) {
      console.error('Error fetching laporan:', err)
      toast.error(err.response?.data?.message || 'Laporan tidak ditemukan')
      setLaporan(undefined) // undefined = error, null = loading
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [id])

  const handleKomentar = async (e) => {
    e.preventDefault()
    if (!isiKomentar.trim()) return
    setSendingKomentar(true)
    try {
      await createKomentar(id, { isi: isiKomentar, is_internal: isInternal })
      setIsiKomentar('')
      setIsInternal(false)
      const res = await getKomentar(id)
      setKomentar(res.data.data.komentar)
      toast.success('Komentar ditambahkan')
    } catch (err) {
      toast.error('Gagal menambahkan komentar')
    } finally {
      setSendingKomentar(false)
    }
  }

  const handleDeleteKomentar = async (kid) => {
    if (!confirm('Hapus komentar ini?')) return
    try {
      await deleteKomentar(kid)
      setKomentar((prev) => prev.filter((k) => k.id !== kid))
      toast.success('Komentar dihapus')
    } catch (err) {
      toast.error('Gagal menghapus komentar')
    }
  }

  const handleUpdateStatus = async () => {
    setUpdatingStatus(true)
    try {
      await updateStatus(id, { status: newStatus, catatan_admin: catatanAdmin })
      toast.success('Status diperbarui')
      fetchData()
    } catch (err) {
      toast.error('Gagal memperbarui status')
    } finally {
      setUpdatingStatus(false)
    }
  }

  if (loading) return <Spinner />

  // Halaman error jika laporan tidak ditemukan (misal ID tidak valid)
  if (laporan === undefined) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 24px' }}>
        <AlertCircle size={48} color="#dc2626" style={{ marginBottom: 16 }} />
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>
          Laporan tidak ditemukan
        </h2>
        <p style={{ color: '#64748b', marginBottom: 20 }}>
          Laporan mungkin telah dihapus atau Anda tidak memiliki akses.
        </p>
        <Link to={isAdmin ? '/admin/laporan' : '/laporan'}>
          <Button variant="secondary"><ArrowLeft size={14} /> Kembali</Button>
        </Link>
      </div>
    )
  }

  if (!laporan) return <Spinner />

  const backPath = isAdmin ? '/admin/laporan' : '/laporan'

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <Link to={backPath} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13, marginBottom: 20 }}>
        <ArrowLeft size={14} /> Kembali
      </Link>

      {/* Header */}
      <Card style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 10, flexWrap: 'wrap' }}>
              <Badge type={laporan.status} />
              <Badge type={laporan.kategori} />
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>{laporan.judul}</h1>
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', fontSize: 13, color: '#64748b' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <User size={13} /> {laporan.pelapor?.nama}
              </span>
              {laporan.lokasi && (
                <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <MapPin size={13} /> {laporan.lokasi}
                </span>
              )}
              <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Calendar size={13} />
                {new Date(laporan.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 16, padding: 16, background: '#f8fafc', borderRadius: 8, fontSize: 14, color: '#334155', lineHeight: 1.7 }}>
          {laporan.deskripsi}
        </div>

        {laporan.catatan_admin && (
          <div style={{ marginTop: 12, padding: 14, background: '#fffbeb', borderRadius: 8, border: '1px solid #fde68a', fontSize: 13 }}>
            <strong style={{ color: '#92400e' }}>Catatan Admin:</strong>
            <p style={{ color: '#78350f', marginTop: 4 }}>{laporan.catatan_admin}</p>
          </div>
        )}

        {/* Gambar */}
        {laporan.gambar?.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8 }}>Foto Bukti</div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {laporan.gambar.map((g, i) => (
                <a key={i} href={`/uploads/${g}`} target="_blank" rel="noreferrer">
                  <img src={`/uploads/${g}`} alt="" style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: 8, border: '2px solid #e2e8f0' }} />
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Peta lokasi */}
        {laporan.latitude && laporan.longitude && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#475569', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={13} color="#2563eb" /> Lokasi di Peta
            </div>
            <MapPicker
              lat={parseFloat(laporan.latitude)}
              lng={parseFloat(laporan.longitude)}
              readOnly
              height={240}
            />
          </div>
        )}
      </Card>

      {/* Admin: Update Status */}
      {isAdmin && (
        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 14 }}>Update Status Laporan</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div style={{ minWidth: 160 }}>
              <Select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} label="Status">
                <option value="menunggu">Menunggu</option>
                <option value="diproses">Diproses</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
              </Select>
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 4 }}>Catatan Admin</label>
              <input
                value={catatanAdmin}
                onChange={(e) => setCatatanAdmin(e.target.value)}
                placeholder="Tambahkan catatan (opsional)"
                style={{ padding: '9px 12px', borderRadius: 8, fontSize: 13, border: '1px solid #e2e8f0', outline: 'none', width: '100%' }}
              />
            </div>
            <Button onClick={handleUpdateStatus} loading={updatingStatus}>Simpan</Button>
          </div>
        </Card>
      )}

      {/* Komentar */}
      <Card>
        <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 16 }}>
          Komentar ({komentar.length})
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 20 }}>
          {komentar.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13, textAlign: 'center', padding: '16px 0' }}>Belum ada komentar.</p>
          ) : komentar.map((k) => (
            <div key={k.id} style={{
              padding: 14, borderRadius: 10,
              background: k.is_internal ? '#fdf4ff' : '#f8fafc',
              border: `1px solid ${k.is_internal ? '#e9d5ff' : '#e2e8f0'}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%', background: '#2563eb',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <User size={13} color="#fff" />
                  </div>
                  <div>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{k.komentator?.nama}</span>
                    <Badge type={k.komentator?.role} />
                  </div>
                  {k.is_internal && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#9333ea', fontWeight: 600 }}>
                      <Lock size={11} /> Internal
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>
                    {new Date(k.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  {(k.user_id === user?.id || isAdmin) && (
                    <button onClick={() => handleDeleteKomentar(k.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#dc2626', display: 'flex' }}>
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
              <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.6 }}>{k.isi}</p>
            </div>
          ))}
        </div>

        {/* Form komentar */}
        <form onSubmit={handleKomentar} style={{ borderTop: '1px solid #f1f5f9', paddingTop: 16 }}>
          <textarea
            value={isiKomentar}
            onChange={(e) => setIsiKomentar(e.target.value)}
            placeholder="Tulis komentar..."
            rows={3}
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 13,
              border: '1px solid #e2e8f0', outline: 'none', resize: 'vertical', marginBottom: 10,
            }}
          />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            {isAdmin && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#475569', cursor: 'pointer' }}>
                <input type="checkbox" checked={isInternal} onChange={(e) => setIsInternal(e.target.checked)} />
                <Lock size={13} /> Komentar Internal
              </label>
            )}
            <div style={{ marginLeft: 'auto' }}>
              <Button type="submit" loading={sendingKomentar} size="sm">
                <Send size={13} /> Kirim
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  )
}
