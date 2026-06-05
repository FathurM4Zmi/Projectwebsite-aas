import { useNavigate, Link } from 'react-router-dom'
import { FileText, Shield, Clock, CheckCircle, ArrowRight, MapPin, MessageSquare } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const features = [
  { icon: FileText,      title: 'Mudah Melapor',       desc: 'Sampaikan laporan Anda dengan mudah disertai foto dan lokasi kejadian.' },
  { icon: Clock,         title: 'Pantau Status',        desc: 'Lacak perkembangan laporan Anda secara real-time dari mana saja.' },
  { icon: MessageSquare, title: 'Komunikasi Langsung',  desc: 'Berinteraksi langsung dengan petugas melalui fitur komentar.' },
  { icon: Shield,        title: 'Aman & Terpercaya',    desc: 'Data laporan Anda terlindungi dan ditangani oleh petugas berwenang.' },
]

const steps = [
  { num: '01', title: 'Daftar Akun',   desc: 'Buat akun gratis dengan email Anda.' },
  { num: '02', title: 'Buat Laporan',  desc: 'Isi formulir laporan dengan detail kejadian dan foto.' },
  { num: '03', title: 'Pantau Proses', desc: 'Ikuti perkembangan penanganan laporan Anda.' },
  { num: '04', title: 'Selesai',       desc: 'Terima konfirmasi ketika laporan telah ditangani.' },
]

export default function LandingPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // Jika sudah login → ke form laporan, belum login → ke halaman login
  const handleBuatLaporan = () => {
    if (user) {
      navigate('/laporan/buat')
    } else {
      navigate('/login', { state: { from: '/laporan/buat', message: 'Silakan login terlebih dahulu untuk membuat laporan.' } })
    }
  }

  return (
    <div>
      {/* ── Hero ── */}
      <section style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #2563eb 50%, #3b82f6 100%)',
        padding: '80px 24px', textAlign: 'center', color: '#fff',
      }}>
        <div style={{ maxWidth: 680, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,255,255,.15)', borderRadius: 20,
            padding: '6px 16px', fontSize: 13, fontWeight: 600, marginBottom: 24,
          }}>
            <MapPin size={14} /> Sistem Pelaporan Masyarakat
          </div>
          <h1 style={{ fontSize: 'clamp(28px, 5vw, 48px)', fontWeight: 800, lineHeight: 1.2, marginBottom: 20 }}>
            Laporkan Masalah,<br />Wujudkan Perubahan
          </h1>
          <p style={{ fontSize: 17, opacity: .85, marginBottom: 36, lineHeight: 1.7 }}>
            Platform pelaporan masyarakat yang memudahkan Anda menyampaikan
            keluhan dan aspirasi kepada pihak berwenang secara cepat dan transparan.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={handleBuatLaporan}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '13px 28px', borderRadius: 10, fontWeight: 700, fontSize: 15,
                background: '#fff', color: '#2563eb', border: 'none', cursor: 'pointer',
              }}
            >
              Buat Laporan <ArrowRight size={16} />
            </button>
            {!user && (
              <Link to="/register" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '13px 28px', borderRadius: 10, fontWeight: 700, fontSize: 15,
                background: 'rgba(255,255,255,.15)', color: '#fff',
                border: '2px solid rgba(255,255,255,.4)',
              }}>
                Daftar Sekarang
              </Link>
            )}
            {user && (
              <Link
                to={user.role === 'user' ? '/dashboard' : '/admin/dashboard'}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '13px 28px', borderRadius: 10, fontWeight: 700, fontSize: 15,
                  background: 'rgba(255,255,255,.15)', color: '#fff',
                  border: '2px solid rgba(255,255,255,.4)',
                }}
              >
                Ke Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ background: '#fff', padding: '32px 24px', borderBottom: '1px solid #f1f5f9' }}>
        <div style={{
          maxWidth: 900, margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 24,
          textAlign: 'center',
        }}>
          {[
            { num: '1.200+', label: 'Laporan Masuk' },
            { num: '980+',   label: 'Laporan Selesai' },
            { num: '98%',    label: 'Tingkat Kepuasan' },
            { num: '24 Jam', label: 'Respons Cepat' },
          ].map((s) => (
            <div key={s.label}>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#2563eb' }}>{s.num}</div>
              <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: '64px 24px', background: '#f8fafc' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>
              Kenapa Menggunakan SiPelaporan?
            </h2>
            <p style={{ color: '#64748b', fontSize: 15 }}>
              Kami hadir untuk menjembatani masyarakat dengan pemerintah secara digital.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20 }}>
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} style={{
                background: '#fff', borderRadius: 12, padding: 24,
                border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,.06)',
              }}>
                <div style={{
                  width: 44, height: 44, borderRadius: 10, background: '#eff6ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
                }}>
                  <Icon size={22} color="#2563eb" />
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>{title}</h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ padding: '64px 24px', background: '#fff' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>Cara Kerja</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 24 }}>
            {steps.map(({ num, title, desc }) => (
              <div key={num} style={{ textAlign: 'center' }}>
                <div style={{
                  width: 52, height: 52, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px', color: '#fff', fontSize: 16, fontWeight: 800,
                }}>
                  {num}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>{title}</h3>
                <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{
        background: 'linear-gradient(135deg, #1e3a8a, #2563eb)',
        padding: '64px 24px', textAlign: 'center', color: '#fff',
      }}>
        <h2 style={{ fontSize: 28, fontWeight: 800, marginBottom: 16 }}>
          Siap Membuat Perubahan?
        </h2>
        <p style={{ fontSize: 15, opacity: .85, marginBottom: 32 }}>
          Bergabunglah dengan ribuan warga yang telah mempercayakan laporan mereka kepada kami.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={handleBuatLaporan}
            style={{
              padding: '13px 32px', borderRadius: 10, fontWeight: 700, fontSize: 15,
              background: '#fff', color: '#2563eb', border: 'none', cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', gap: 8,
            }}
          >
            <FileText size={16} /> Buat Laporan Sekarang
          </button>
          {!user ? (
            <Link to="/login" style={{
              padding: '13px 32px', borderRadius: 10, fontWeight: 700, fontSize: 15,
              background: 'rgba(255,255,255,.15)', color: '#fff',
              border: '2px solid rgba(255,255,255,.4)',
            }}>
              Masuk ke Akun
            </Link>
          ) : (
            <Link
              to={user.role === 'user' ? '/dashboard' : '/admin/dashboard'}
              style={{
                padding: '13px 32px', borderRadius: 10, fontWeight: 700, fontSize: 15,
                background: 'rgba(255,255,255,.15)', color: '#fff',
                border: '2px solid rgba(255,255,255,.4)',
              }}
            >
              Ke Dashboard
            </Link>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{
        background: '#0f172a', color: '#94a3b8',
        padding: '24px', textAlign: 'center', fontSize: 13,
      }}>
        © {new Date().getFullYear()} SiPelaporan — Sistem Pelaporan Masyarakat
      </footer>
    </div>
  )
}
