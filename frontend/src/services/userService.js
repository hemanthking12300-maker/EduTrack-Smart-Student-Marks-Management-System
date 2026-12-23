import api from './api';

export const userService = {
  async getMe() {
    const { data } = await api.get('/users/me');
    return data;
  },
  async updateMe(payload) {
    const { data } = await api.put('/users/me', payload);
    return data;
  },
  async getAllUsers() {
    const { data } = await api.get('/users');
    return data;
  },
  async createAdmin(payload) {
    const { data } = await api.post('/users', payload);
    return data;
  },
  async updateStatus(id, active) {
    const { data } = await api.patch(`/users/${id}/status`, { active });
    return data;
  },
  async deleteUser(id) {
    const { data } = await api.delete(`/users/${id}`);
    return data;
  },
  async getAllParents() {
    const { data } = await api.get('/parents');
    return data;
  },
  async createParent(payload) {
    const { data } = await api.post('/parents', payload);
    return data;
  },
  async updateParent(id, payload) {
    const { data } = await api.put(`/parents/${id}`, payload);
    return data;
  },
  async deleteParent(id) {
    const { data } = await api.delete(`/parents/${id}`);
    return data;
  },
};
