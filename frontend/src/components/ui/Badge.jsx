const variants = {
  menunggu:   { bg: '#fffbeb', color: '#d97706', label: 'Menunggu' },
  diproses:   { bg: '#eff6ff', color: '#2563eb', label: 'Diproses' },
  selesai:    { bg: '#f0fdf4', color: '#16a34a', label: 'Selesai'  },
  ditolak:    { bg: '#fef2f2', color: '#dc2626', label: 'Ditolak'  },
  user:       { bg: '#f1f5f9', color: '#475569', label: 'User'     },
  admin:      { bg: '#eff6ff', color: '#2563eb', label: 'Admin'    },
  super_admin:{ bg: '#fdf4ff', color: '#9333ea', label: 'Super Admin' },
  infrastruktur: { bg: '#fff7ed', color: '#ea580c', label: 'Infrastruktur' },
  lingkungan:    { bg: '#f0fdf4', color: '#16a34a', label: 'Lingkungan'    },
  keamanan:      { bg: '#fef2f2', color: '#dc2626', label: 'Keamanan'      },
  sosial:        { bg: '#fdf4ff', color: '#9333ea', label: 'Sosial'        },
  lainnya:       { bg: '#f1f5f9', color: '#475569', label: 'Lainnya'       },
}

export default function Badge({ type, children }) {
  const v = variants[type] || { bg: '#f1f5f9', color: '#475569', label: type }
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      padding: '2px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
      background: v.bg, color: v.color,
    }}>
      {children || v.label}
    </span>
  )
}
