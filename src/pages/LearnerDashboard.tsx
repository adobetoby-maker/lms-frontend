import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Clock, ChevronRight, Inbox } from 'lucide-react';
import { getMyCourses } from '../api/courses';
import { EnrollmentStatus } from '../types';
import StatusBadge from '../components/StatusBadge';

export default function LearnerDashboard() {
  const navigate = useNavigate();

  const { data: enrollments, isLoading, isError } = useQuery({
    queryKey: ['my-courses'],
    queryFn: getMyCourses,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">My Courses</h1>
          <p className="text-gray-400 mt-1 text-sm">Your assigned training courses</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-[#1a1a2e] rounded-2xl flex items-center justify-center mb-4 border border-[#2a2a4a]">
            <Inbox className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No assigned courses</h3>
          <p className="text-gray-400 text-sm max-w-sm">
            You have no assigned courses at this time. Your administrator will invite you when
            training is available.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">My Courses</h1>
        <p className="text-gray-400 mt-1 text-sm">Your assigned training courses</p>
      </div>

      {/* Empty state */}
      {(!enrollments || enrollments.length === 0) ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-[#1a1a2e] rounded-2xl flex items-center justify-center mb-4 border border-[#2a2a4a]">
            <Inbox className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No assigned courses</h3>
          <p className="text-gray-400 text-sm max-w-sm">
            You have no assigned courses at this time. Your administrator will invite you when
            training is available.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {enrollments.map((enrollment) => {
            const isPassed = enrollment.status === EnrollmentStatus.Passed;
            return (
              <button
                key={enrollment.id}
                onClick={() => navigate(`/course/${enrollment.courseId}`)}
                className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 text-left hover:border-blue-600/60 hover:bg-[#1e1e38] transition-all group"
              >
                {/* Course icon */}
                <div className="flex items-start justify-between mb-4">
                  <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-blue-400" />
                  </div>
                  <StatusBadge status={enrollment.status} />
                </div>

                {/* Title & description */}
                <h3 className="font-semibold text-white mb-1.5 group-hover:text-blue-300 transition-colors line-clamp-2">
                  {enrollment.course.title}
                </h3>
                <p className="text-gray-400 text-sm line-clamp-2 mb-4">
                  {enrollment.course.description}
                </p>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-[#2a2a4a]">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="w-3.5 h-3.5" />
                    {enrollment.course.videos?.length ?? 0} video
                    {(enrollment.course.videos?.length ?? 0) !== 1 ? 's' : ''}
                  </div>
                  <div className="flex items-center gap-1 text-blue-400 text-xs font-medium">
                    {isPassed ? 'View' : 'Continue'}
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
