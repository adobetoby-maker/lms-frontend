import apiClient from './client';
import type {
  Course,
  EnrollmentSummary,
  CompletionRecord,
  Question,
  Video,
} from '../types';

// Courses
export const getAdminCourses = async (): Promise<Course[]> => {
  const { data } = await apiClient.get<Course[]>('/admin/courses');
  return data;
};

export const createCourse = async (courseData: {
  title: string;
  description: string;
}): Promise<Course> => {
  const { data } = await apiClient.post<Course>('/admin/courses', courseData);
  return data;
};

export const updateCourse = async (
  id: number,
  courseData: Partial<{
    title: string;
    description: string;
    requireFullVideoWatch: boolean;
    isActive: boolean;
  }>
): Promise<Course> => {
  const { data } = await apiClient.put<Course>(`/admin/courses/${id}`, courseData);
  return data;
};

export const deleteCourse = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/courses/${id}`);
};

// Videos
export const addVideo = async (
  courseId: number,
  videoData: { title: string; type: number; url: string; durationSeconds?: number; sortOrder?: number }
): Promise<Video> => {
  const { data } = await apiClient.post<Video>(`/admin/courses/${courseId}/videos`, videoData);
  return data;
};

export const deleteVideo = async (videoId: number): Promise<void> => {
  await apiClient.delete(`/admin/videos/${videoId}`);
};

// Questions
export const addQuestion = async (
  courseId: number,
  questionData: {
    text: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
  }
): Promise<Question> => {
  const { data } = await apiClient.post<Question>(
    `/admin/courses/${courseId}/questions`,
    questionData
  );
  return data;
};

export const updateQuestion = async (
  id: number,
  questionData: Partial<{
    text: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctAnswer: string;
  }>
): Promise<Question> => {
  const { data } = await apiClient.put<Question>(`/admin/questions/${id}`, questionData);
  return data;
};

export const deleteQuestion = async (id: number): Promise<void> => {
  await apiClient.delete(`/admin/questions/${id}`);
};

// Enrollments
export const inviteUser = async (courseId: number, email: string): Promise<void> => {
  await apiClient.post(`/admin/courses/${courseId}/invite`, { email });
};

export const getCourseEnrollments = async (courseId: number): Promise<EnrollmentSummary[]> => {
  const { data } = await apiClient.get<EnrollmentSummary[]>(
    `/admin/courses/${courseId}/enrollments`
  );
  return data;
};

export const getAllCompletions = async (): Promise<CompletionRecord[]> => {
  const { data } = await apiClient.get<CompletionRecord[]>('/admin/completions');
  return data;
};

export const getAdminStats = async (): Promise<{
  totalCourses: number;
  totalEnrollments: number;
  totalCompletions: number;
}> => {
  const { data } = await apiClient.get('/admin/stats');
  return data;
};
