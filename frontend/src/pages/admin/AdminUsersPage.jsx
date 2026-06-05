import { useEffect, useState } from 'react'
import { getUsers, createUser, updateUser, deleteUser } from '../../api/users'
import Card from '../../components/ui/Card'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Spinner from '../../components/ui/Spinner'
import Modal from '../../components/ui/Modal'
import Input, { Select } from '../../components/ui/Input'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { PlusCircle, Pencil, Trash2, Search, UserCheck } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 })
  const [modal, setModal] = useState(null) // 'create' | { user } for edit
  const [deleting, setDeleting] = useState(null)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm()

  const fetchUsers = async (page = 1) => {
    setLoading(true)
    try {
      const res = await getUsers({ page, limit: 15, search: search || undefined })
      setUsers(res.data.data.users)
      setPagination(res.data.data.pagination)
    } catch {
      toast.error('Gagal memuat data user')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchUsers() }, [search])

  const openCreate = () => {
    reset({ nama: '', email: '', password: '', role: 'user', no_telepon: '', is_active: true })
    setModal('create')
  }

  const openEdit = (u) => {
    reset({ nama: u.nama, email: u.email, role: u.role, no_telepon: u.no_telepon || '', is_active: u.is_active })
    setModal(u)
  }

  const onSubmit = async (data) => {
    setSaving(true)
    try {
      if (modal === 'create') {
        await createUser(data)
        toast.success('User berhasil dibuat')
      } else {
        const payload = { ...data }
        if (!payload.password) delete payload.password
        await updateUser(modal.id, payload)
        toast.success('User berhasil diperbarui')
      }
      setModal(null)
      fetchUsers(pagination.page)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menyimpan')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Hapus user ini? Semua laporan terkait juga akan dihapus.')) return
    setDeleting(id)
    try {
      await deleteUser(id)
      toast.success('User dihapus')
      fetchUsers(pagination.page)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Gagal menghapus')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b' }}>Manajemen User</h1>
          <p style={{ color: '#64748b', fontSize: 14, marginTop: 4 }}>
            Kelola akun pengguna dan ubah role mereka.
          </p>
        </div>
        <Button onClick={openCreate}><PlusCircle size={15} /> Tambah User</Button>
      </div>

      {/* Search */}
      <Card padding="14px" style={{ marginBottom: 16 }}>
        <div style={{ position: 'relative', maxWidth: 360 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
          <input
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ padding: '8px 12px 8px 32px', borderRadius: 8, fontSize: 13, border: '1px solid #e2e8f0', outline: 'none', width: '100%' }}
          />
        </div>
      </Card>

      <Card padding="0">
        {loading ? <Spinner /> : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '48px 24px', color: '#94a3b8' }}>Tidak ada user.</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  {['Nama', 'Email', 'Role', 'Status', 'Bergabung', 'Aksi'].map((h) => (
                    <th key={h} style={{ padding: '11px 14px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: .5 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9', opacity: u.is_active ? 1 : .55 }}>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: 13 }}>{u.nama}</div>
                      {u.no_telepon && <div style={{ fontSize: 11, color: '#94a3b8' }}>{u.no_telepon}</div>}
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: '#475569' }}>{u.email}</td>
                    <td style={{ padding: '12px 14px' }}><Badge type={u.role} /></td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{
                        fontSize: 12, fontWeight: 600, padding: '2px 10px', borderRadius: 20,
                        background: u.is_active ? '#f0fdf4' : '#f1f5f9',
                        color: u.is_active ? '#16a34a' : '#94a3b8',
                      }}>
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: '#94a3b8' }}>
                      {new Date(u.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(u)}>
                          <Pencil size={13} />
                        </Button>
                        {u.id !== currentUser?.id && (
                          <Button
                            variant="danger" size="sm"
                            loading={deleting === u.id}
                            onClick={() => handleDelete(u.id)}
                          >
                            <Trash2 size={13} />
                          </Button>
                        )}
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
              <button key={p} onClick={() => fetchUsers(p)} style={{
                width: 32, height: 32, borderRadius: 6, border: '1px solid #e2e8f0',
                background: p === pagination.page ? '#2563eb' : '#fff',
                color: p === pagination.page ? '#fff' : '#475569',
                fontWeight: 600, fontSize: 13, cursor: 'pointer',
              }}>{p}</button>
            ))}
          </div>
        )}
      </Card>

      {/* Create / Edit Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'create' ? 'Tambah User Baru' : 'Edit User'}
      >
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Nama Lengkap *"
            placeholder="Nama lengkap"
            error={errors.nama?.message}
            {...register('nama', { required: 'Nama wajib diisi' })}
          />
          <Input
            label="Email *"
            type="email"
            placeholder="email@contoh.com"
            error={errors.email?.message}
            {...register('email', { required: 'Email wajib diisi' })}
          />
          <Input
            label={modal === 'create' ? 'Password *' : 'Password (kosongkan jika tidak diubah)'}
            type="password"
            placeholder="Minimal 6 karakter"
            error={errors.password?.message}
            {...register('password', modal === 'create' ? {
              required: 'Password wajib diisi',
              minLength: { value: 6, message: 'Minimal 6 karakter' },
            } : {
              minLength: { value: 6, message: 'Minimal 6 karakter' },
            })}
          />
          <Input
            label="No. Telepon"
            placeholder="08xxxxxxxxxx"
            {...register('no_telepon')}
          />

          {/* Role — ini fitur utama super admin */}
          <div style={{ padding: 16, background: '#fdf4ff', borderRadius: 10, border: '1px solid #e9d5ff' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 10 }}>
              <UserCheck size={16} color="#9333ea" />
              <span style={{ fontSize: 13, fontWeight: 700, color: '#7e22ce' }}>Pengaturan Role</span>
            </div>
            <Select
              label="Role User"
              error={errors.role?.message}
              {...register('role', { required: 'Role wajib dipilih' })}
            >
              <option value="user">User — Hanya bisa membuat laporan</option>
              <option value="admin">Admin — Dapat mengelola semua laporan</option>
              <option value="super_admin">Super Admin — Akses penuh termasuk manajemen user</option>
            </Select>
          </div>

          {modal !== 'create' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="checkbox" id="is_active" {...register('is_active')} />
              <label htmlFor="is_active" style={{ fontSize: 13, color: '#475569', cursor: 'pointer' }}>
                Akun aktif
              </label>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <Button variant="secondary" type="button" onClick={() => setModal(null)}>Batal</Button>
            <Button type="submit" loading={saving}>
              {modal === 'create' ? 'Buat User' : 'Simpan Perubahan'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
