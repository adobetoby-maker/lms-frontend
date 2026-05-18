import apiClient from './client';
import type { Question, QuizResult } from '../types';

export const getQuiz = async (courseId: number): Promise<Question[]> => {
  const { data } = await apiClient.get<Question[]>(`/courses/${courseId}/quiz`);
  return data;
};

export const submitQuiz = async (
  courseId: number,
  answers: Record<number, string>
): Promise<QuizResult> => {
  const { data } = await apiClient.post<QuizResult>(`/courses/${courseId}/quiz/submit`, {
    answers,
  });
  return data;
};
