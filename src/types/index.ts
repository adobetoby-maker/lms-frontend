export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isAdmin: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Course {
  id: number;
  title: string;
  description: string;
  requireFullVideoWatch: boolean;
  isActive: boolean;
  videos: Video[];
  questions?: Question[];
}

export const VideoType = {
  YouTube: 0,
  Vimeo: 1,
  Upload: 2,
} as const;
export type VideoType = (typeof VideoType)[keyof typeof VideoType];

export interface Video {
  id: number;
  title: string;
  type: VideoType;
  url: string;
  durationSeconds: number;
  sortOrder: number;
}

export interface Question {
  id: number;
  text: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
}

export const EnrollmentStatus = {
  Invited: 0,
  InProgress: 1,
  Passed: 2,
  Failed: 3,
} as const;
export type EnrollmentStatus = (typeof EnrollmentStatus)[keyof typeof EnrollmentStatus];

export interface Enrollment {
  id: number;
  courseId: number;
  status: EnrollmentStatus;
  videoWatched: boolean;
  invitedAt: string;
  completedAt?: string;
  course: Course;
}

export interface EnrollmentSummary {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  status: EnrollmentStatus;
  invitedAt: string;
  completedAt?: string;
}

export interface QuizResult {
  score: number;
  passed: boolean;
  correctCount: number;
  totalCount: number;
}

export interface AdminStats {
  totalCourses: number;
  totalEnrollments: number;
  totalCompletions: number;
}

export interface CompletionRecord {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  courseId: number;
  courseTitle: string;
  completedAt: string;
}
