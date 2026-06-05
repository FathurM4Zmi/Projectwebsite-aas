import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { ShieldCheck } from 'lucide-react'
import { register as apiRegister } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function RegisterPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, watch, formState: { errors } } = useForm()
  const password = watch('password')

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const { konfirmasi_password, ...payload } = data
      // Hapus no_telepon jika kosong agar tidak dikirim ke backend
      if (!payload.no_telepon) delete payload.no_telepon
      const res = await apiRegister(payload)
      const { user, token } = res.data.data
      login(user, token)
      toast.success('Registrasi berhasil! Selamat datang.')
      navigate('/dashboard')
    } catch (err) {
      const data = err.response?.data
      if (data?.errors?.length) {
        // Tampilkan semua pesan validasi dari backend
        data.errors.forEach((e) => toast.error(e.msg || e.message))
      } else {
        toast.error(data?.message || 'Registrasi gagal')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)', display: 'flex',
      alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #eff6ff 0%, #f8fafc 100%)',
      padding: 24,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: 40,
        width: '100%', maxWidth: 460,
        boxShadow: '0 4px 24px rgba(0,0,0,.08)',
        border: '1px solid #e2e8f0',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 64, height: 64, margin: '0 auto 16px',
            background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
            borderRadius: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(37,99,235,.3)',
          }}>
            <ShieldCheck size={32} color="#fff" />
          </div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>
            SiPelaporan
          </h1>
          <p style={{ fontSize: 14, color: '#64748b', marginBottom: 4 }}>
            Buat akun baru
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8' }}>
            Sudah punya akun?{' '}
            <Link to="/login" style={{ color: '#2563eb', fontWeight: 600 }}>Masuk di sini</Link>
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Nama Lengkap"
            placeholder="Masukkan nama lengkap"
            error={errors.nama?.message}
            {...register('nama', { required: 'Nama wajib diisi' })}
          />
          <Input
            label="Email"
            type="email"
            placeholder="nama@email.com"
            error={errors.email?.message}
            {...register('email', {
              required: 'Email wajib diisi',
              pattern: { value: /\S+@\S+\.\S+/, message: 'Format email tidak valid' },
            })}
          />
          <Input
            label="No. Telepon (opsional)"
            type="tel"
            placeholder="08xxxxxxxxxx"
            error={errors.no_telepon?.message}
            {...register('no_telepon')}
          />
          <Input
            label="Password"
            type="password"
            placeholder="Minimal 6 karakter"
            error={errors.password?.message}
            {...register('password', {
              required: 'Password wajib diisi',
              minLength: { value: 6, message: 'Password minimal 6 karakter' },
            })}
          />
          <Input
            label="Konfirmasi Password"
            type="password"
            placeholder="Ulangi password"
            error={errors.konfirmasi_password?.message}
            {...register('konfirmasi_password', {
              required: 'Konfirmasi password wajib diisi',
              validate: (v) => v === password || 'Password tidak cocok',
            })}
          />

          <Button type="submit" fullWidth loading={loading} size="lg" style={{ marginTop: 8 }}>
            Daftar Sekarang
          </Button>
        </form>
      </div>
    </div>
  )
}
