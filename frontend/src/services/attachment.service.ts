import api from './api';

export const attachmentService = {
  upload: async (file: File, sourceType: string, sourceId: string, uploadedById: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sourceType', sourceType);
    formData.append('sourceId', sourceId);
    formData.append('uploadedById', uploadedById);
    const response = await api.post('/attachments/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  download: async (id: string) => {
    const response = await api.get(`/attachments/${id}/download`, { responseType: 'blob' });
    return response.data;
  },

  remove: async (id: string) => {
    await api.delete(`/attachments/${id}`);
  },
};
