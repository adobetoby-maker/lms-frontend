import apiClient from './client';
import type { Course, Enrollment } from '../types';

export const getMyCourses = async (): Promise<Enrollment[]> => {
  const { data } = await apiClient.get<Enrollment[]>('/courses/my');
  return data;
};

export const getCourse = async (id: number): Promise<Course> => {
  const { data } = await apiClient.get<Course>(`/courses/${id}`);
  return data;
};

export const updateProgress = async (
  courseId: number,
  seconds: number,
  watched: boolean
): Promise<void> => {
  await apiClient.post(`/courses/${courseId}/progress`, { seconds, watched });
};
