import api from './axios'

export const getKomentar = (laporanId) => api.get(`/laporan/${laporanId}/komentar`)
export const createKomentar = (laporanId, data) => api.post(`/laporan/${laporanId}/komentar`, data)
export const updateKomentar = (id, data) => api.put(`/komentar/${id}`, data)
export const deleteKomentar = (id) => api.delete(`/komentar/${id}`)
