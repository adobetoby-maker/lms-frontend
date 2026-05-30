import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BookOpen, Users, Trophy, ChevronRight, TrendingUp,
  UserCheck, Clock, Plus, Video, HelpCircle,
} from 'lucide-react';
import { getAdminCourses, getAllCompletions } from '../api/admin';

export default function AdminDashboard() {
  const { data: courses = [], isLoading: cLoading } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: getAdminCourses,
  });

  const { data: completions = [], isLoading: compLoading } = useQuery({
    queryKey: ['admin-completions'],
    queryFn: getAllCompletions,
  });

  // Aggregate stats from existing endpoints
  const totalCourses = courses.length;
  const totalCompletions = completions.length;

  // Unique learners from completions
  const uniqueLearners = new Set(completions.map(c => c.userId)).size;

  const isLoading = cLoading || compLoading;

  // Recent completions (last 5)
  const recent = [...completions]
    .sort((a, b) => new Date(b.completedAt ?? 0).getTime() - new Date(a.completedAt ?? 0).getTime())
    .slice(0, 5);

  const statCards = [
    {
      label: 'Active Courses',
      value: totalCourses,
      icon: BookOpen,
      color: 'text-blue-400',
      bg: 'bg-blue-600/20',
      border: 'border-blue-600/20',
      sub: 'Training modules',
    },
    {
      label: 'Completions',
      value: totalCompletions,
      icon: Trophy,
      color: 'text-emerald-400',
      bg: 'bg-emerald-600/20',
      border: 'border-emerald-600/20',
      sub: 'Courses completed',
    },
    {
      label: 'Unique Learners',
      value: uniqueLearners,
      icon: Users,
      color: 'text-indigo-400',
      bg: 'bg-indigo-600/20',
      border: 'border-indigo-600/20',
      sub: 'Have completed training',
    },
  ];

  const quickActions = [
    { label: 'Manage Courses', href: '/admin/courses', icon: BookOpen, color: 'text-blue-400', desc: 'Create and edit training courses' },
    { label: 'View Completions', href: '/admin/completions', icon: Trophy, color: 'text-emerald-400', desc: 'See completed enrollments' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Training program overview</p>
        </div>
        <Link
          to="/admin/courses"
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" /> New Course
        </Link>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {statCards.map(card => (
          <div key={card.label} className={`bg-[#1a1a2e] border ${card.border} rounded-xl p-5`}>
            <div className="flex items-start justify-between mb-4">
              <div className={`w-9 h-9 ${card.bg} rounded-lg flex items-center justify-center`}>
                <card.icon className={`w-4.5 h-4.5 ${card.color}`} style={{ width: 18, height: 18 }} />
              </div>
            </div>
            {isLoading ? (
              <div className="space-y-1">
                <div className="h-8 w-16 bg-[#2a2a4a] rounded animate-pulse" />
                <div className="h-3 w-24 bg-[#2a2a4a] rounded animate-pulse" />
              </div>
            ) : (
              <>
                <div className="text-3xl font-bold text-white mb-1">{card.value}</div>
                <div className="text-xs text-gray-500">{card.sub}</div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Two-column grid: course breakdown + recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Course breakdown */}
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2a4a]">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-semibold text-white">Courses</span>
            </div>
            <Link to="/admin/courses" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              Manage all →
            </Link>
          </div>

          {isLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2].map(i => (
                <div key={i} className="h-16 bg-[#2a2a4a] rounded-lg animate-pulse" />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-5">
              <BookOpen className="w-8 h-8 text-gray-600 mb-3" />
              <p className="text-sm text-gray-400">No courses yet</p>
              <Link to="/admin/courses" className="mt-2 text-xs text-blue-400 hover:underline">
                Create your first course
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-[#2a2a4a]">
              {courses.map(course => (
                <Link
                  key={course.id}
                  to={`/admin/courses/${course.id}`}
                  className="flex items-center gap-4 px-5 py-4 hover:bg-[#1e1e38] transition-colors group"
                >
                  <div className="w-8 h-8 bg-blue-600/15 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate group-hover:text-blue-300 transition-colors">
                      {course.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <Video className="w-3 h-3" /> {(course.videos?.length ?? 0)} video{(course.videos?.length ?? 0) !== 1 ? 's' : ''}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-500">
                        <HelpCircle className="w-3 h-3" /> {(course.questions?.length ?? 0)} question{(course.questions?.length ?? 0) !== 1 ? 's' : ''}
                      </span>
                      <span className={`text-xs px-1.5 py-0.5 rounded-full ${course.isActive ? 'bg-emerald-900/40 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
                        {course.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors flex-shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent completions */}
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#2a2a4a]">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-semibold text-white">Recent Completions</span>
            </div>
            <Link to="/admin/completions" className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
              View all →
            </Link>
          </div>

          {compLoading ? (
            <div className="p-5 space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-12 bg-[#2a2a4a] rounded-lg animate-pulse" />)}
            </div>
          ) : recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-5">
              <UserCheck className="w-8 h-8 text-gray-600 mb-3" />
              <p className="text-sm text-gray-400">No completions yet</p>
              <p className="text-xs text-gray-500 mt-1">Completions will appear here once learners finish courses</p>
            </div>
          ) : (
            <div className="divide-y divide-[#2a2a4a]">
              {recent.map(c => (
                <div key={c.userId + c.courseId} className="flex items-center gap-3 px-5 py-3.5">
                  <div className="w-7 h-7 rounded-full bg-emerald-900/40 flex items-center justify-center flex-shrink-0">
                    <span className="text-xs font-bold text-emerald-400">
                      {(c.firstName?.[0] ?? '') + (c.lastName?.[0] ?? '')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white font-medium truncate">
                      {c.firstName} {c.lastName}
                    </p>
                    <p className="text-xs text-gray-500 truncate">{c.courseTitle}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-xs font-semibold text-emerald-400">✓</span>
                    <p className="text-xs text-gray-600">
                      {c.completedAt ? new Date(c.completedAt).toLocaleDateString() : '—'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Overall completion bar */}
      {!isLoading && totalCompletions > 0 && (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              <span className="text-sm font-medium text-white">Completion Progress</span>
            </div>
            <span className="text-sm font-bold text-emerald-400">{totalCompletions} completed</span>
          </div>
          <div className="h-2 bg-[#2a2a4a] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-700"
              style={{ width: `${Math.min(100, (totalCompletions / Math.max(totalCourses * uniqueLearners, 1)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div>
        <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickActions.map(action => (
            <Link
              key={action.href}
              to={action.href}
              className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 flex items-center justify-between hover:border-blue-600/40 hover:bg-[#1e1e38] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#252545] rounded-lg flex items-center justify-center border border-[#3a3a5a]">
                  <action.icon className={`w-4 h-4 ${action.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm group-hover:text-blue-300 transition-colors">{action.label}</h3>
                  <p className="text-gray-500 text-xs mt-0.5">{action.desc}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors flex-shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Getting started */}
      {!isLoading && totalCourses === 0 && (
        <div className="bg-gradient-to-r from-blue-900/30 to-indigo-900/20 border border-blue-700/40 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-white mb-1">Get started in 3 steps</h3>
              <ol className="text-sm text-gray-400 space-y-1 list-decimal list-inside">
                <li>Create a course under <Link to="/admin/courses" className="text-blue-400 hover:underline">Courses</Link></li>
                <li>Add videos (YouTube, Vimeo, or direct URL) and quiz questions</li>
                <li>Invite learners by email — they get a registration link</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
