import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, Circle, User as UserIcon } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useSocket } from '../../context/SocketContext'
import { getRooms, getRiwayatChat } from '../../api/chat'
import Spinner from '../../components/ui/Spinner'
import Badge from '../../components/ui/Badge'

export default function AdminChatPage() {
  const { user } = useAuth()
  const { socket, onlineUsers } = useSocket()
  const [rooms, setRooms] = useState([])
  const [loadingRooms, setLoadingRooms] = useState(true)
  const [activeRoom, setActiveRoom] = useState(null)
  const [pesan, setPesan] = useState([])
  const [input, setInput] = useState('')
  const bottomRef = useRef(null)

  // Load daftar room
  const fetchRooms = async () => {
    try {
      const res = await getRooms()
      setRooms(res.data.data.rooms || [])
    } catch {
      setRooms([])
    } finally {
      setLoadingRooms(false)
    }
  }

  useEffect(() => { fetchRooms() }, [])

  // Load riwayat saat pilih room
  useEffect(() => {
    if (!activeRoom) return
    getRiwayatChat(activeRoom.room_id)
      .then((res) => setPesan(res.data.data.pesan || []))
      .catch(() => setPesan([]))
    socket?.emit('join_room', activeRoom.room_id)
    socket?.emit('baca_pesan', activeRoom.room_id)
    // Reset unread di room ini
    setRooms((prev) => prev.map((r) =>
      r.room_id === activeRoom.room_id ? { ...r, unread: 0 } : r
    ))
  }, [activeRoom?.room_id])

  // Terima pesan baru
  useEffect(() => {
    if (!socket) return

    const handler = (msg) => {
      // Update rooms list
      fetchRooms()

      if (activeRoom && msg.room_id === activeRoom.room_id) {
        setPesan((prev) => {
          if (prev.find((p) => p.id === msg.id)) return prev
          return [...prev, msg]
        })
        socket.emit('baca_pesan', msg.room_id)
      }
    }

    socket.on('pesan_baru', handler)
    return () => socket.off('pesan_baru', handler)
  }, [socket, activeRoom])

  // Auto scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [pesan])

  const handleSend = () => {
    if (!input.trim() || !socket || !activeRoom) return
    socket.emit('kirim_pesan', {
      room_id: activeRoom.room_id,
      pesan: input.trim(),
    })
    setInput('')
  }

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const isOnline = (userId) => onlineUsers.includes(userId)

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 100px)', gap: 0, borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#fff' }}>

      {/* Sidebar — daftar room */}
      <div style={{ width: 280, borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
        <div style={{ padding: '16px', borderBottom: '1px solid #f1f5f9' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>Pesan Masuk</h2>
          <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>{rooms.length} percakapan</p>
        </div>

        <div style={{ flex: 1, overflowY: 'auto' }}>
          {loadingRooms ? <Spinner size={24} /> : rooms.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '32px 16px', color: '#94a3b8', fontSize: 13 }}>
              Belum ada pesan masuk.
            </div>
          ) : rooms.map((room) => (
            <button
              key={room.room_id}
              onClick={() => setActiveRoom(room)}
              style={{
                width: '100%', padding: '12px 16px', border: 'none', cursor: 'pointer',
                background: activeRoom?.room_id === room.room_id ? '#eff6ff' : 'transparent',
                borderLeft: activeRoom?.room_id === room.room_id ? '3px solid #2563eb' : '3px solid transparent',
                display: 'flex', alignItems: 'center', gap: 10, textAlign: 'left',
                borderBottom: '1px solid #f8fafc',
              }}
            >
              <div style={{ position: 'relative', flexShrink: 0 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: '50%', background: '#eff6ff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <UserIcon size={18} color="#2563eb" />
                </div>
                {isOnline(room.user?.id) && (
                  <span style={{
                    position: 'absolute', bottom: 0, right: 0,
                    width: 10, height: 10, borderRadius: '50%',
                    background: '#22c55e', border: '2px solid #fff',
                  }} />
                )}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>
                    {room.user?.nama}
                  </span>
                  {room.unread > 0 && (
                    <span style={{
                      background: '#2563eb', color: '#fff', borderRadius: 10,
                      fontSize: 10, fontWeight: 700, padding: '1px 6px',
                    }}>
                      {room.unread}
                    </span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {room.last_message?.pesan || 'Belum ada pesan'}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Area chat */}
      {!activeRoom ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: '#94a3b8', gap: 12 }}>
          <MessageCircle size={48} style={{ opacity: .3 }} />
          <p style={{ fontSize: 14 }}>Pilih percakapan untuk memulai</p>
        </div>
      ) : (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          {/* Header chat */}
          <div style={{
            padding: '12px 20px', borderBottom: '1px solid #e2e8f0',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{ position: 'relative' }}>
              <div style={{
                width: 38, height: 38, borderRadius: '50%', background: '#eff6ff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <UserIcon size={18} color="#2563eb" />
              </div>
              {isOnline(activeRoom.user?.id) && (
                <span style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 10, height: 10, borderRadius: '50%',
                  background: '#22c55e', border: '2px solid #fff',
                }} />
              )}
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#1e293b' }}>
                {activeRoom.user?.nama}
              </div>
              <div style={{ fontSize: 12, color: isOnline(activeRoom.user?.id) ? '#16a34a' : '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                <Circle size={7} fill={isOnline(activeRoom.user?.id) ? '#16a34a' : '#94a3b8'} color="transparent" />
                {isOnline(activeRoom.user?.id) ? 'Online' : 'Offline'}
              </div>
            </div>
            <div style={{ marginLeft: 'auto' }}>
              <Badge type={activeRoom.user?.role} />
            </div>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1, overflowY: 'auto', padding: '16px 20px',
            display: 'flex', flexDirection: 'column', gap: 10,
            background: '#f8fafc',
          }}>
            {pesan.length === 0 && (
              <div style={{ textAlign: 'center', color: '#94a3b8', fontSize: 13, marginTop: 60 }}>
                Belum ada pesan dalam percakapan ini.
              </div>
            )}
            {pesan.map((p) => {
              const isMine = p.sender_id === user.id
              return (
                <div key={p.id} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
                  <div style={{
                    maxWidth: '65%', padding: '9px 14px',
                    borderRadius: isMine ? '14px 14px 2px 14px' : '14px 14px 14px 2px',
                    background: isMine ? '#2563eb' : '#fff',
                    color: isMine ? '#fff' : '#1e293b',
                    fontSize: 13, lineHeight: 1.5,
                    boxShadow: '0 1px 3px rgba(0,0,0,.08)',
                    border: isMine ? 'none' : '1px solid #e2e8f0',
                  }}>
                    {!isMine && (
                      <div style={{ fontSize: 11, fontWeight: 700, color: '#2563eb', marginBottom: 3 }}>
                        {p.pengirim?.nama}
                      </div>
                    )}
                    <div>{p.pesan}</div>
                    <div style={{ fontSize: 10, opacity: .6, marginTop: 4, textAlign: 'right' }}>
                      {new Date(p.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                      {isMine && <span style={{ marginLeft: 4 }}>{p.is_read ? '✓✓' : '✓'}</span>}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '12px 16px', borderTop: '1px solid #e2e8f0',
            display: 'flex', gap: 10, background: '#fff', alignItems: 'flex-end',
          }}>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ketik balasan... (Enter untuk kirim)"
              rows={1}
              style={{
                flex: 1, padding: '10px 14px', borderRadius: 20, fontSize: 13,
                border: '1px solid #e2e8f0', outline: 'none', resize: 'none',
                maxHeight: 100, overflowY: 'auto',
              }}
            />
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                background: input.trim() ? '#2563eb' : '#e2e8f0',
                border: 'none', cursor: input.trim() ? 'pointer' : 'default',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, transition: 'background .15s',
              }}
            >
              <Send size={16} color={input.trim() ? '#fff' : '#94a3b8'} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
