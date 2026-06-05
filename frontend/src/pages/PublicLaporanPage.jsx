import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Upload, X, CheckCircle, FileText, ArrowLeft } from 'lucide-react'
import { createLaporan } from '../api/laporan'
import { useAuth } from '../context/AuthContext'
import Button from '../components/ui/Button'
import Input, { Textarea, Select } from '../components/ui/Input'

export default function PublicLaporanPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [submitted, setSubmitted] = useState(false)

  const { register, handleSubmit, formState: { errors }, reset } = useForm()

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length + images.length > 5) {
      toast.error('Maksimal 5 gambar')
      return
    }
    setImages((prev) => [...prev, ...files])
    files.forEach((f) => {
      const reader = new FileReader()
      reader.onload = (ev) => setPreviews((prev) => [...prev, ev.target.result])
      reader.readAsDataURL(f)
    })
  }

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx))
    setPreviews((prev) => prev.filter((_, i) => i !== idx))
  }

  const onSubmit = async (data) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu untuk membuat laporan')
      navigate('/login')
      return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => { if (v) fd.append(k, v) })
      images.forEach((img) => fd.append('gambar', img))
      await createLaporan(fd)
      setSubmitted(true)
      reset()
      setImages([])
      setPreviews([])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal mengirim laporan')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 60px)', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        background: '#f8fafc', padding: 24,
      }}>
        <div style={{
          background: '#fff', borderRadius: 16, padding: 48,
          maxWidth: 480, width: '100%', textAlign: 'center',
          boxShadow: '0 4px 24px rgba(0,0,0,.08)',
        }}>
          <div style={{
            width: 72, height: 72, background: '#f0fdf4', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <CheckCircle size={36} color="#16a34a" />
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>
            Laporan Terkirim!
          </h2>
          <p style={{ color: '#64748b', marginBottom: 28, lineHeight: 1.7 }}>
            Laporan Anda telah berhasil dikirim dan akan segera ditindaklanjuti oleh petugas.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Button onClick={() => setSubmitted(false)}>Buat Laporan Lagi</Button>
            <Button variant="secondary" onClick={() => navigate('/dashboard')}>
              Lihat Dashboard
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: '#f8fafc', minHeight: 'calc(100vh - 60px)', padding: '32px 24px' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        <Link to="/" style={{
          display: 'inline-flex', alignItems: 'center', gap: 6,
          color: '#64748b', fontSize: 13, marginBottom: 20,
        }}>
          <ArrowLeft size={14} /> Kembali ke Beranda
        </Link>

        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: '#1e293b', marginBottom: 6 }}>
            Formulir Pengajuan Laporan
          </h1>
          <p style={{ color: '#64748b', fontSize: 14 }}>
            Sampaikan laporan Anda dengan lengkap agar dapat segera ditindaklanjuti.
            {!user && (
              <span> <Link to="/login" style={{ color: '#2563eb', fontWeight: 600 }}>Login</Link> untuk melanjutkan.</span>
            )}
          </p>
        </div>

        <div style={{
          background: '#fff', borderRadius: 16, padding: 32,
          boxShadow: '0 1px 3px rgba(0,0,0,.08)', border: '1px solid #e2e8f0',
        }}>
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Input
              label="Judul Laporan *"
              placeholder="Contoh: Jalan berlubang di Jl. Merdeka"
              error={errors.judul?.message}
              {...register('judul', { required: 'Judul wajib diisi' })}
            />

            <Textarea
              label="Deskripsi Laporan *"
              placeholder="Jelaskan masalah secara detail: lokasi, waktu kejadian, dampak yang ditimbulkan..."
              rows={5}
              error={errors.deskripsi?.message}
              {...register('deskripsi', { required: 'Deskripsi wajib diisi' })}
            />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <Select
                label="Kategori *"
                error={errors.kategori?.message}
                {...register('kategori', { required: 'Kategori wajib dipilih' })}
              >
                <option value="">-- Pilih Kategori --</option>
                <option value="infrastruktur">Infrastruktur</option>
                <option value="lingkungan">Lingkungan</option>
                <option value="keamanan">Keamanan</option>
                <option value="sosial">Sosial</option>
                <option value="lainnya">Lainnya</option>
              </Select>

              <Input
                label="Lokasi Kejadian"
                placeholder="Nama jalan / kelurahan"
                {...register('lokasi')}
              />
            </div>

            {/* Upload Gambar */}
            <div>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 8 }}>
                Foto Bukti (maks. 5 foto)
              </label>
              <label style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: 8, padding: '24px 16px', borderRadius: 10,
                border: '2px dashed #cbd5e1', cursor: 'pointer',
                background: '#f8fafc', transition: 'border-color .15s',
              }}>
                <Upload size={24} color="#94a3b8" />
                <span style={{ fontSize: 13, color: '#64748b' }}>
                  Klik untuk upload atau drag & drop
                </span>
                <span style={{ fontSize: 12, color: '#94a3b8' }}>JPG, PNG, GIF, WEBP — maks. 5MB per file</span>
                <input
                  type="file" accept="image/*" multiple hidden
                  onChange={handleImageChange}
                />
              </label>

              {previews.length > 0 && (
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                  {previews.map((src, i) => (
                    <div key={i} style={{ position: 'relative' }}>
                      <img src={src} alt="" style={{
                        width: 80, height: 80, objectFit: 'cover', borderRadius: 8,
                        border: '2px solid #e2e8f0',
                      }} />
                      <button
                        type="button"
                        onClick={() => removeImage(i)}
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          width: 20, height: 20, borderRadius: '50%',
                          background: '#dc2626', border: 'none', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        <X size={11} color="#fff" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button type="submit" fullWidth loading={loading} size="lg">
              <FileText size={16} /> Kirim Laporan
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
