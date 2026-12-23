import api from './api';

export const settingsService = {
  async getPublicSettings() {
    const { data } = await api.get('/settings/public');
    return data;
  },
  async updateSettings(payload) {
    const { data } = await api.put('/settings', payload);
    return data;
  },
  async getGradeRules() {
    const { data } = await api.get('/grade-rules');
    return data;
  },
  async createGradeRule(payload) {
    const { data } = await api.post('/grade-rules', payload);
    return data;
  },
  async updateGradeRule(id, payload) {
    const { data } = await api.put(`/grade-rules/${id}`, payload);
    return data;
  },
  async deleteGradeRule(id) {
    const { data } = await api.delete(`/grade-rules/${id}`);
    return data;
  },
};
