import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Trophy, Clock, ChevronRight, Play, CheckCircle2, Inbox } from 'lucide-react';
import { getMyCourses } from '../api/courses';
import { useAuthStore } from '../store/authStore';
import { EnrollmentStatus } from '../types';
import StatusBadge from '../components/StatusBadge';

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function LearnerDashboard() {
  const navigate = useNavigate();
  const { user } = useAuthStore();

  const { data: enrollments = [], isLoading } = useQuery({
    queryKey: ['my-courses'],
    queryFn: getMyCourses,
  });

  const passed     = enrollments.filter(e => e.status === EnrollmentStatus.Passed);
  const inProgress = enrollments.filter(e => e.status === EnrollmentStatus.InProgress);
  const invited    = enrollments.filter(e => e.status === EnrollmentStatus.Invited);

  // "Continue" course = first in-progress, else first invited
  const continueCourse = inProgress[0] ?? invited[0] ?? null;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-8">

      {/* Hero welcome */}
      <div className="bg-gradient-to-br from-[#1a1a2e] via-[#1a1a38] to-[#0f0f28] border border-[#2a2a4a] rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 w-32 h-32 bg-indigo-600/8 rounded-full blur-2xl pointer-events-none" />

        <div className="relative">
          <p className="text-sm text-gray-400 mb-1">{greeting()}</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">
            {user?.firstName ?? 'Learner'} {user?.lastName ?? ''}
          </h1>
          <p className="text-gray-400 text-sm">
            {enrollments.length === 0
              ? 'No courses assigned yet'
              : passed.length === enrollments.length
              ? '🎉 All courses completed!'
              : `${passed.length} of ${enrollments.length} courses completed`}
          </p>
        </div>

        {/* Progress bar */}
        {enrollments.length > 0 && (
          <div className="relative mt-5">
            <div className="flex justify-between text-xs text-gray-500 mb-2">
              <span>Overall Progress</span>
              <span>{Math.round((passed.length / enrollments.length) * 100)}%</span>
            </div>
            <div className="h-2 bg-[#2a2a4a] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-700"
                style={{ width: `${(passed.length / enrollments.length) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Continue CTA */}
        {continueCourse && (
          <button
            onClick={() => navigate(`/course/${continueCourse.courseId}`)}
            className="mt-5 flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-3 rounded-xl transition-all shadow-lg shadow-blue-600/25 group"
          >
            <Play className="w-4 h-4 fill-current" />
            <span className="text-sm">Continue: {continueCourse.course.title}</span>
            <ChevronRight className="w-4 h-4 ml-auto group-hover:translate-x-0.5 transition-transform" />
          </button>
        )}
      </div>

      {/* Stat pills */}
      {enrollments.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Enrolled', value: enrollments.length, icon: BookOpen, color: 'text-blue-400', bg: 'bg-blue-600/15' },
            { label: 'In Progress', value: inProgress.length + invited.length, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-600/15' },
            { label: 'Completed', value: passed.length, icon: Trophy, color: 'text-emerald-400', bg: 'bg-emerald-600/15' },
          ].map(s => (
            <div key={s.label} className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-4 text-center">
              <div className={`w-8 h-8 ${s.bg} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <div className="text-xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Course cards */}
      {enrollments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 bg-[#1a1a2e] rounded-2xl flex items-center justify-center mb-4 border border-[#2a2a4a]">
            <Inbox className="w-8 h-8 text-gray-500" />
          </div>
          <h3 className="text-lg font-medium text-white mb-2">No courses yet</h3>
          <p className="text-gray-400 text-sm max-w-sm">
            Your administrator will invite you to training courses when they're ready.
          </p>
        </div>
      ) : (
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">My Courses</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrollments.map(enrollment => {
              const isPassed = enrollment.status === EnrollmentStatus.Passed;
              const isNew    = enrollment.status === EnrollmentStatus.Invited;
              const videos   = enrollment.course.videos ?? [];
              const totalVideos = videos.length;
              // Video progress is tracked server-side; show watched state
              const watchedCount = enrollment.videoWatched ? totalVideos : 0;
              const progressPct = totalVideos > 0
                ? Math.round((watchedCount / totalVideos) * 100)
                : 0;

              return (
                <button
                  key={enrollment.id}
                  onClick={() => navigate(`/course/${enrollment.courseId}`)}
                  className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 text-left hover:border-blue-600/60 hover:bg-[#1e1e38] transition-all group text-left w-full"
                >
                  {/* Top row */}
                  <div className="flex items-start justify-between mb-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0
                      ${isPassed ? 'bg-emerald-600/20' : 'bg-blue-600/20'}`}>
                      {isPassed
                        ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        : <BookOpen className="w-5 h-5 text-blue-400" />}
                    </div>
                    <StatusBadge status={enrollment.status} />
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors line-clamp-2 text-sm">
                    {enrollment.course.title}
                  </h3>
                  <p className="text-gray-400 text-xs line-clamp-2 mb-4">
                    {enrollment.course.description}
                  </p>

                  {/* Progress bar */}
                  {totalVideos > 0 && !isPassed && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Video progress</span>
                        <span>{watchedCount}/{totalVideos} watched</span>
                      </div>
                      <div className="h-1.5 bg-[#2a2a4a] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 rounded-full transition-all"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-[#2a2a4a]">
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {totalVideos} video{totalVideos !== 1 ? 's' : ''}
                      </span>
                      {enrollment.course.questions && (
                        <span className="flex items-center gap-1">
                          {enrollment.course.questions.length} question{enrollment.course.questions.length !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                    <div className={`flex items-center gap-1 text-xs font-semibold
                      ${isPassed ? 'text-emerald-400' : isNew ? 'text-amber-400' : 'text-blue-400'}`}>
                      {isPassed ? 'Review' : isNew ? 'Start' : 'Continue'}
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
