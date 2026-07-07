import api from './api';
import type { TrainingPlan, TrainingCourse, TrainingEnrollment, TrainingEvaluation, PaginatedResponse } from '@/types';

export const trainingService = {
  getPlans: async (params?: Record<string, string>) => { const r = await api.get<PaginatedResponse<TrainingPlan>>('/training/plans', { params }); return r as unknown as PaginatedResponse<TrainingPlan>; },
  getPlanById: async (id: string) => { const r = await api.get<TrainingPlan>(`/training/plans/${id}`); return r.data; },
  createPlan: async (data: Partial<TrainingPlan>) => { const r = await api.post<TrainingPlan>('/training/plans', data); return r.data; },
  updatePlan: async (id: string, data: Partial<TrainingPlan>) => { const r = await api.patch<TrainingPlan>(`/training/plans/${id}`, data); return r.data; },
  duplicatePlan: async (id: string) => { const r = await api.post(`/training/plans/${id}/duplicate`); return r.data; },
  deletePlan: async (id: string) => { await api.delete(`/training/plans/${id}`); },
  createCourse: async (data: Partial<TrainingCourse>) => { const r = await api.post<TrainingCourse>('/training/courses', data); return r.data; },
  getCoursesByPlan: async (planId: string) => { const r = await api.get(`/training/plans/${planId}/courses`); return r.data; },
  updateCourse: async (id: string, data: Partial<TrainingCourse>) => { const r = await api.patch<TrainingCourse>(`/training/courses/${id}`, data); return r.data; },
  deleteCourse: async (id: string) => { await api.delete(`/training/courses/${id}`); },
  enroll: async (data: Partial<TrainingEnrollment>) => { const r = await api.post('/training/enrollments', data); return r.data; },
  updateEnrollment: async (id: string, data: Partial<TrainingEnrollment>) => { const r = await api.patch(`/training/enrollments/${id}`, data); return r.data; },
  getEnrollmentsByCourse: async (courseId: string) => { const r = await api.get(`/training/courses/${courseId}/enrollments`); return r.data; },
  addEvaluation: async (data: Partial<TrainingEvaluation>) => { const r = await api.post('/training/evaluations', data); return r.data; },
};
