import api from './api';

export const marksService = {
  async getAll(params = {}) {
    const { data } = await api.get('/marks', { params });
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/marks/${id}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/marks', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/marks/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/marks/${id}`);
    return data;
  },
};
