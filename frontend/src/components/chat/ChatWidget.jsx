import { useEffect, useRef, useState } from 'react'
import { MessageCircle, X, Send, Circle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import { getRiwayatChat } from '../../api/chat'

export default function ChatWidget() {
  const { user } = useAuth()
  const { socket, onlineUsers } = useSocket()
  const [open, setOpen] = useState(false)
  const [pesan, setPesan] = useState([])
  const [input, setInput] = useState('')
  const [unread, setUnread] = useState(0)
  const bottomRef = useRef(null)

  if (!user) return null

  const roomId = `user_${user.id}`
  const isAdminOnline = onlineUsers.some((id) => id !== user.id)

  // Load riwayat saat widget dibuka
  useEffect(() => {
    if (!open) return
    getRiwayatChat(roomId)
      .then((res) => setPesan(res.data.data.pesan || []))
      .catch(() => {})
    setUnread(0)
    socket?.emit('baca_pesan', roomId)
  }, [open, roomId])

  // Terima pesan baru via socket
  useEffect(() => {
    if (!socket) return

    const handler = (msg) => {
      if (msg.room_id !== roomId) return
      setPesan((prev) => {
        // Hindari duplikat
        if (prev.find((p) => p.id === msg.id)) return prev
        return [...prev, msg]
      })
      if (!open) setUnread((n) => n + 1)
      else socket.emit('baca_pesan', roomId)
    }

    socket.on('pesan_baru', handler)
    return () => socket.off('pesan_baru', handler)
  }, [socket, open, roomId])

  // Auto scroll ke bawah
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [pesan, open])

  const handleSend = () => {
    if (!input.trim() || !socket) return
    socket.emit('kirim_pesan', { room_id: roomId, pesan: input.trim() })
    setInput('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 999 }}>
      {/* Chat Window */}
      {open && (
        <div style={{
          position: 'absolute', bottom: 64, right: 0,
          width: 320, height: 440,
          background: '#fff', borderRadius: 16,
          boxShadow: '0 8px 32px rgba(0,0,0,.18)',
          border: '1px solid #e2e8f0',
          display: 'flex', flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
            padding: '14px 16px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 36, height: 36, borderRadius: '50%',
                background: 'rgba(255,255,255,.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <MessageCircle size={18} color="#fff" />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14 }}>
                  Hubungi Admin
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: 'rgba(255,255,255,.8)' }}>
                  <Circle size={7} fill={isAdminOnline ? '#4ade80' : '#94a3b8'} color="transparent" />
                  {isAdminOnline ? 'Admin online' : 'Admin offline'}
                </div>
              </div>
            </div>
            <button onClick={() => setOpen(false)} style={{
              background: 'rgba(255,255,255,.2)', border: 'none', borderRadius: 8,
              cursor: 'pointer', color: '#fff', display: 'flex', padding: 6,
            }}>
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '12px 14px',
            display: 'flex', flexDirection: 'column', gap: 8,
            background: '#f8fafc',
          }}>
            {pesan.length === 0 && (
              <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 40 }}>
                <MessageCircle size={32} style={{ marginBottom: 8, opacity: .4 }} />
                <p>Belum ada pesan.</p>
                <p style={{ fontSize: 12 }}>Kirim pesan untuk menghubungi admin.</p>
              </div>
            )}
            {pesan.map((p) => {
              const isMine = p.sender_id === user.id
              return (
                <div key={p.id} style={{
                  display: 'flex',
                  justifyContent: isMine ? 'flex-end' : 'flex-start',
                }}>
                  <div style={{
                    maxWidth: '75%',
                    padding: '8px 12px',
                    borderRadius: isMine ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                    background: isMine ? '#2563eb' : '#fff',
                    color: isMine ? '#fff' : '#1e293b',
                    fontSize: 13, lineHeight: 1.5,
                    boxShadow: '0 1px 2px rgba(0,0,0,.08)',
                    border: isMine ? 'none' : '1px solid #e2e8f0',
                  }}>
                    {!isMine && (
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', marginBottom: 2 }}>
                        {p.pengirim?.nama}
                      </div>
                    )}
                    <div>{p.pesan}</div>
                    <div style={{ fontSize: 10, opacity: .6, marginTop: 3, textAlign: 'right' }}>
                      {new Date(p.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '10px 12px', borderTop: '1px solid #e2e8f0',
            display: 'flex', gap: 8, background: '#fff',
          }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ketik pesan..."
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 20, fontSize: 13,
                border: '1px solid #e2e8f0', outline: 'none',
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                width: 36, height: 36, borderRadius: '50%',
                background: input.trim() ? '#2563eb' : '#e2e8f0',
                border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background .15s',
              }}
            >
              <Send size={15} color={input.trim() ? '#fff' : '#94a3b8'} />
            </button>
          </div>
        </div>
      )}

      {/* Bubble Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        style={{
          width: 52, height: 52, borderRadius: '50%',
          background: 'linear-gradient(135deg, #2563eb, #3b82f6)',
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 16px rgba(37,99,235,.4)',
          position: 'relative',
        }}
      >
        {open ? <X size={22} color="#fff" /> : <MessageCircle size={22} color="#fff" />}
        {!open && unread > 0 && (
          <span style={{
            position: 'absolute', top: -2, right: -2,
            background: '#dc2626', color: '#fff',
            borderRadius: '50%', width: 18, height: 18,
            fontSize: 11, fontWeight: 700,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '2px solid #fff',
          }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
    </div>
  )
}
