import api from './api';

export const attachmentService = {
  upload: async (file: File, sourceType: string, sourceId: string, uploadedById: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('sourceType', sourceType);
    formData.append('sourceId', sourceId);
    formData.append('uploadedById', uploadedById);
    const response = await api.post('/attachments/upload', formData);
    return response;
  },

  download: async (id: string) => {
    return await api.get(`/attachments/${id}/download`, { responseType: 'blob' }) as Blob;
  },

  remove: async (id: string) => {
    await api.delete(`/attachments/${id}`);
  },
};
