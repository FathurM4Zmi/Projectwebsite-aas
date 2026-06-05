import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { login as loginApi } from '../../api/auth'
import { useAuth } from '../../context/AuthContext'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)

  const from = location.state?.from
  const infoMessage = location.state?.message

  const { register, handleSubmit, formState: { errors } } = useForm()

  const onSubmit = async (data) => {
    setLoading(true)
    try {
      const res = await loginApi(data)
      const { user, token } = res.data.data
      login(user, token)
      toast.success(`Selamat datang, ${user.nama}!`)
      if (from) {
        navigate(from, { replace: true })
      } else if (user.role === 'admin' || user.role === 'super_admin') {
        navigate('/admin/dashboard', { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      const errData = err.response?.data
      if (errData?.errors?.length) {
        errData.errors.forEach((e) => toast.error(e.msg || e.message))
      } else {
        toast.error(errData?.message || 'Email atau password salah')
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
        width: '100%', maxWidth: 420,
        boxShadow: '0 4px 24px rgba(0,0,0,.08)',
        border: '1px solid #e2e8f0',
      }}>
        {/* Logo */}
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
            Masuk ke akun Anda
          </p>
          <p style={{ fontSize: 13, color: '#94a3b8' }}>
            Belum punya akun?{' '}
            <Link to="/register" style={{ color: '#2563eb', fontWeight: 600 }}>Daftar sekarang</Link>
          </p>
        </div>

        {/* Info redirect */}
        {infoMessage && (
          <div style={{
            marginBottom: 20, padding: '12px 16px', borderRadius: 8,
            background: '#eff6ff', border: '1px solid #bfdbfe',
            fontSize: 13, color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: 8,
          }}>
            <ShieldCheck size={14} />
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: '#334155' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Masukkan password"
                style={{
                  padding: '9px 40px 9px 12px', borderRadius: 8, fontSize: 14,
                  border: `1px solid ${errors.password ? '#dc2626' : '#e2e8f0'}`,
                  outline: 'none', width: '100%',
                }}
                {...register('password', { required: 'Password wajib diisi' })}
              />
              <button
                type="button"
                onClick={() => setShowPass(!showPass)}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8',
                  display: 'flex', alignItems: 'center',
                }}
              >
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && (
              <span style={{ fontSize: 12, color: '#dc2626' }}>{errors.password.message}</span>
            )}
          </div>

          <Button type="submit" fullWidth loading={loading} size="lg" style={{ marginTop: 4 }}>
            Masuk
          </Button>
        </form>
      </div>
    </div>
  )
}
