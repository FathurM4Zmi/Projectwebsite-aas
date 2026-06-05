import api from './axios'

export const getRiwayatChat = (roomId) => api.get(`/chat/${roomId}`)
export const getRooms = () => api.get('/chat/rooms')
export const kirimPesanRest = (roomId, pesan) => api.post(`/chat/${roomId}`, { pesan })
