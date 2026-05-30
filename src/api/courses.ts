import apiClient from './client';
import type { Course, Enrollment } from '../types';
import { EnrollmentStatus } from '../types';

// Map string status from API to numeric enum
function parseStatus(s: string): EnrollmentStatus {
  switch (s) {
    case 'Passed':  return EnrollmentStatus.Passed;
    case 'Failed':  return EnrollmentStatus.Failed;
    case 'Invited': return EnrollmentStatus.Invited;
    default:        return EnrollmentStatus.InProgress;
  }
}

export const getMyCourses = async (): Promise<Enrollment[]> => {
  // API returns courses with embedded enrollment data (not a nested structure)
  const { data } = await apiClient.get<any[]>('/courses');
  return data.map(item => ({
    id: item.id,
    courseId: item.id,
    status: parseStatus(item.enrollmentStatus ?? ''),
    videoWatched: item.videoWatched ?? false,
    invitedAt: item.createdAt ?? new Date().toISOString(),
    completedAt: item.completedAt,
    course: {
      id: item.id,
      title: item.title,
      description: item.description,
      requireFullVideoWatch: item.requireFullVideoWatch,
      isActive: item.isActive,
      videos: item.videos ?? Array.from({ length: item.videoCount ?? 0 }, (_, i) => ({
        id: i, title: `Video ${i + 1}`, type: 0, url: '', durationSeconds: 0, sortOrder: i,
      })),
      questions: item.questions ?? Array.from({ length: item.questionCount ?? 0 }, (_, i) => ({
        id: i, text: '', optionA: '', optionB: '', optionC: '', optionD: '',
      })),
    } as Course,
  })) as Enrollment[];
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
