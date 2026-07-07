import api from '@/services/api';

export const importService = {
  downloadTemplate: async (entityType: string): Promise<void> => {
    const blob = await api.get(`/reports/import/${entityType}/template`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(blob as unknown as Blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${entityType}_import_template.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  importEntityData: async (
    entityType: string,
    file: File,
  ): Promise<{ success: boolean; message: string; count?: number }> => {
    const formData = new FormData();
    formData.append('file', file);

    return await api.post(`/reports/import/${entityType}`, formData);
  },
};
