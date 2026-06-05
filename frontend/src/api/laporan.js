import api from './axios'

export const getLaporan = (params) => api.get('/laporan', { params })
export const getLaporanById = (id) => api.get(`/laporan/${id}`)
export const createLaporan = (data) => api.post('/laporan', data) // FormData
export const updateLaporan = (id, data) => api.put(`/laporan/${id}`, data)
export const deleteLaporan = (id) => api.delete(`/laporan/${id}`)
export const updateStatus = (id, data) => api.patch(`/laporan/${id}/status`, data)
