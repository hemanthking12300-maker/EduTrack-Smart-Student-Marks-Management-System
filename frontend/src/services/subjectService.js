import api from './api';

export const subjectService = {
  async getAll(assignedOnly = false) {
    const { data } = await api.get('/subjects', { params: { assignedOnly } });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/subjects', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/subjects/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/subjects/${id}`);
    return data;
  },
};
