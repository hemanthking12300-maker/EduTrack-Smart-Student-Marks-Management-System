import api from './api';

export const resultsService = {
  async getStudentReport(studentId) {
    const { data } = await api.get(`/results/student/${studentId}`);
    return data;
  },
  async getSubjectResults(subjectId) {
    const { data } = await api.get(`/results/subject/${subjectId}`);
    return data;
  },
  async getPerformance() {
    const { data } = await api.get('/results/performance');
    return data;
  },
  async downloadStudentPdf(studentId, filename = 'EduTrack_Result_Report.pdf') {
    const response = await api.get(`/results/report/${studentId}`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};
