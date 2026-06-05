import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Upload, X, ArrowLeft, Send, MapPin, Navigation } from 'lucide-react'
import { createLaporan } from '../../api/laporan'
import Button from '../../components/ui/Button'
import Input, { Textarea, Select } from '../../components/ui/Input'
import Card from '../../components/ui/Card'
import MapPicker from '../../components/ui/MapPicker'

export default function BuatLaporanPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [images, setImages] = useState([])
  const [previews, setPreviews] = useState([])
  const [coords, setCoords] = useState({ lat: null, lng: null })
  const [gettingLocation, setGettingLocation] = useState(false)

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm()
  const lokasiValue = watch('lokasi')

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    if (files.length + images.length > 5) { toast.error('Maksimal 5 gambar'); return }
    setImages((p) => [...p, ...files])
    files.forEach((f) => {
      const reader = new FileReader()
      reader.onload = (ev) => setPreviews((p) => [...p, ev.target.result])
      reader.readAsDataURL(f)
    })
  }

  const removeImage = (idx) => {
    setImages((p) => p.filter((_, i) => i !== idx))
    setPreviews((p) => p.filter((_, i) => i !== idx))
  }

  // Pilih lokasi dari klik peta
  const handleMapSelect = async ({ lat, lng }) => {
    setCoords({ lat, lng })
    // Reverse geocoding pakai Nominatim (gratis, tanpa API key)
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&accept-language=id`
      )
      const data = await res.json()
      if (data.display_name) {
        const short = data.address
          ? [data.address.road, data.address.suburb, data.address.city || data.address.town]
              .filter(Boolean).join(', ')
          : data.display_name
        setValue('lokasi', short)
      }
    } catch {
      // Jika gagal reverse geocode, tetap simpan koordinat
    }
  }

  // Gunakan lokasi GPS perangkat
  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Browser tidak mendukung geolocation')
      return
    }
    setGettingLocation(true)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords
        await handleMapSelect({ lat: latitude, lng: longitude })
        setGettingLocation(false)
        toast.success('Lokasi berhasil dideteksi')
      },
      () => {
        toast.error('Gagal mendapatkan lokasi. Pastikan izin lokasi diaktifkan.')
        setGettingLocation(false)
      }
    )
  }

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(data).forEach(([k, v]) => { if (v) fd.append(k, v) })
      if (coords.lat) fd.append('latitude', coords.lat)
      if (coords.lng) fd.append('longitude', coords.lng)
      images.forEach((img) => fd.append('gambar', img))
      const res = await createLaporan(fd)
      toast.success('Laporan berhasil dibuat!')
      navigate(`/laporan/${res.data.data.laporan.id}`)
    } catch (err) {
      const errData = err.response?.data
      if (errData?.errors?.length) {
        errData.errors.forEach((e) => toast.error(e.msg || e.message))
      } else {
        toast.error(errData?.message || 'Gagal membuat laporan')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Link to="/laporan" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 13, marginBottom: 20 }}>
        <ArrowLeft size={14} /> Kembali
      </Link>
      <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 24 }}>Buat Laporan Baru</h1>

      <Card style={{ maxWidth: 720 }}>
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Judul */}
          <Input
            label="Judul Laporan *"
            placeholder="Contoh: Jalan berlubang di Jl. Merdeka"
            error={errors.judul?.message}
            {...register('judul', { required: 'Judul wajib diisi' })}
          />

          {/* Deskripsi */}
          <Textarea
            label="Deskripsi *"
            placeholder="Jelaskan masalah secara detail: lokasi, waktu, dampak..."
            rows={4}
            error={errors.deskripsi?.message}
            {...register('deskripsi', { required: 'Deskripsi wajib diisi' })}
          />

          {/* Kategori */}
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

          {/* Lokasi + Maps */}
          <div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, marginBottom: 10 }}>
              <div style={{ flex: 1 }}>
                <Input
                  label="Alamat / Lokasi Kejadian"
                  placeholder="Akan terisi otomatis saat klik peta"
                  {...register('lokasi')}
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                loading={gettingLocation}
                onClick={handleGetCurrentLocation}
                style={{ flexShrink: 0, marginBottom: 0 }}
              >
                <Navigation size={14} /> Lokasi Saya
              </Button>
            </div>

            {/* Koordinat info */}
            {coords.lat && (
              <div style={{
                fontSize: 12, color: '#64748b', marginBottom: 8,
                display: 'flex', alignItems: 'center', gap: 4,
              }}>
                <MapPin size={12} color="#16a34a" />
                Koordinat: {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
              </div>
            )}

            {/* Peta */}
            <MapPicker
              lat={coords.lat}
              lng={coords.lng}
              onSelect={handleMapSelect}
              height={280}
            />
          </div>

          {/* Upload Gambar */}
          <div>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'block', marginBottom: 8 }}>
              Foto Bukti (maks. 5)
            </label>
            <label style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              padding: '20px', borderRadius: 10, border: '2px dashed #cbd5e1',
              cursor: 'pointer', background: '#f8fafc',
            }}>
              <Upload size={22} color="#94a3b8" />
              <span style={{ fontSize: 13, color: '#64748b' }}>Klik untuk upload gambar</span>
              <span style={{ fontSize: 11, color: '#94a3b8' }}>JPG, PNG, GIF, WEBP — maks. 5MB</span>
              <input type="file" accept="image/*" multiple hidden onChange={handleImageChange} />
            </label>
            {previews.length > 0 && (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                {previews.map((src, i) => (
                  <div key={i} style={{ position: 'relative' }}>
                    <img src={src} alt="" style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 8, border: '2px solid #e2e8f0' }} />
                    <button type="button" onClick={() => removeImage(i)} style={{
                      position: 'absolute', top: -6, right: -6, width: 20, height: 20,
                      borderRadius: '50%', background: '#dc2626', border: 'none', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <X size={11} color="#fff" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 12, paddingTop: 4 }}>
            <Button type="submit" loading={loading}>
              <Send size={15} /> Kirim Laporan
            </Button>
            <Button variant="secondary" type="button" onClick={() => navigate('/laporan')}>
              Batal
            </Button>
          </div>

        </form>
      </Card>
    </div>
  )
}
