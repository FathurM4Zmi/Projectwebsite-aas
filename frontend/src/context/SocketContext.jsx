import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './AuthContext'

const SocketContext = createContext({ socket: null, onlineUsers: [], connected: false })

export function SocketProvider({ children }) {
  const { user } = useAuth()
  const socketRef = useRef(null)
  const [onlineUsers, setOnlineUsers] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem('token')

    // Jangan connect jika tidak ada user atau token
    if (!user || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setConnected(false)
      }
      return
    }

    // Hindari double connect
    if (socketRef.current?.connected) return

    const socket = io('http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'], // fallback ke polling jika websocket gagal
      reconnection: true,
      reconnectionAttempts: 3,
      reconnectionDelay: 2000,
      timeout: 5000,
    })

    socket.on('connect', () => {
      setConnected(true)
    })

    socket.on('connect_error', (err) => {
      // Gagal connect socket tidak boleh crash app — cukup log
      console.warn('Socket connect error (non-fatal):', err.message)
      setConnected(false)
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('online_users', (users) => {
      setOnlineUsers(users)
    })

    socketRef.current = socket

    return () => {
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
      setOnlineUsers([])
    }
  }, [user?.id]) // hanya re-run jika user berubah

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, onlineUsers, connected }}>
      {children}
    </SocketContext.Provider>
  )
}

export const useSocket = () => useContext(SocketContext)
