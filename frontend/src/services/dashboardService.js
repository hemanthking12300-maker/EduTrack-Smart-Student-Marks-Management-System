import api from './api';

export const dashboardService = {
  async getAdminDashboard() {
    const { data } = await api.get('/dashboard/admin');
    return data;
  },
  async getTeacherDashboard() {
    const { data } = await api.get('/dashboard/teacher');
    return data;
  },
};
