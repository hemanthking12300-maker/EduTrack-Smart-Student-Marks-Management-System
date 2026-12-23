import api from './api';

export const teacherService = {
  async getAll() {
    const { data } = await api.get('/teachers');
    return data;
  },
  async getMe() {
    const { data } = await api.get('/teachers/me');
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/teachers', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/teachers/${id}`, payload);
    return data;
  },
  async assignSubjects(id, subjectIds) {
    const { data } = await api.put(`/teachers/${id}/subjects`, { subjectIds });
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/teachers/${id}`);
    return data;
  },
};
