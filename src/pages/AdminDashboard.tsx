import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Users, Trophy, ChevronRight, TrendingUp, UserCheck, Clock } from 'lucide-react';
import { getAdminStats } from '../api/admin';

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: getAdminStats,
  });

  const totalEnrollments = stats?.totalEnrollments ?? 0;
  const totalCompletions = stats?.totalCompletions ?? 0;
  const completionRate =
    totalEnrollments > 0 ? Math.round((totalCompletions / totalEnrollments) * 100) : 0;

  const statCards = [
    {
      label: 'Total Courses',
      value: stats?.totalCourses ?? 0,
      icon: BookOpen,
      color: 'text-blue-400',
      bg: 'bg-blue-600/20',
      border: 'border-blue-600/20',
      sub: 'Active training modules',
      trend: null,
    },
    {
      label: 'Total Enrollments',
      value: totalEnrollments,
      icon: Users,
      color: 'text-indigo-400',
      bg: 'bg-indigo-600/20',
      border: 'border-indigo-600/20',
      sub: 'Learners invited',
      trend: null,
    },
    {
      label: 'Completions',
      value: totalCompletions,
      icon: Trophy,
      color: 'text-green-400',
      bg: 'bg-green-600/20',
      border: 'border-green-600/20',
      sub: `${completionRate}% completion rate`,
      trend: completionRate,
    },
  ];

  const quickLinks = [
    {
      label: 'Manage Courses',
      href: '/admin/courses',
      description: 'Create, edit, and manage training courses',
      icon: BookOpen,
      accent: 'text-blue-400',
    },
    {
      label: 'View Completions',
      href: '/admin/completions',
      description: 'See all completed enrollments and certificates',
      icon: Trophy,
      accent: 'text-green-400',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Overview of your training program</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`bg-[#1a1a2e] border ${card.border} rounded-xl p-5 relative overflow-hidden`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-9 h-9 ${card.bg} rounded-lg flex items-center justify-center`}>
                <card.icon className={`w-4.5 h-4.5 ${card.color}`} style={{ width: 18, height: 18 }} />
              </div>
              {card.trend !== null && (
                <div className="flex items-center gap-1 text-xs text-green-400 bg-green-400/10 px-2 py-0.5 rounded-full">
                  <TrendingUp className="w-3 h-3" />
                  {card.trend}%
                </div>
              )}
            </div>
            {isLoading ? (
              <>
                <div className="h-8 w-16 bg-[#2a2a4a] rounded animate-pulse mb-1" />
                <div className="h-3 w-24 bg-[#2a2a4a] rounded animate-pulse" />
              </>
            ) : (
              <>
                <div className="text-3xl font-bold text-white mb-1">{card.value}</div>
                <div className="text-xs text-gray-500">{card.sub}</div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* Completion bar */}
      {!isLoading && totalEnrollments > 0 && (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 mb-8">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-white">Overall Completion Rate</span>
            </div>
            <span className="text-sm font-bold text-green-400">{completionRate}%</span>
          </div>
          <div className="h-2 bg-[#2a2a4a] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-green-500 to-emerald-400 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-2">
            {totalCompletions} of {totalEnrollments} learners have completed at least one course
          </p>
        </div>
      )}

      {/* Quick links */}
      <div>
        <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-widest mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 flex items-center justify-between hover:border-blue-600/40 hover:bg-[#1e1e38] transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#252545] rounded-lg flex items-center justify-center border border-[#3a3a5a]">
                  <link.icon className={`w-4 h-4 ${link.accent}`} />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm group-hover:text-blue-300 transition-colors">
                    {link.label}
                  </h3>
                  <p className="text-gray-500 text-xs mt-0.5">{link.description}</p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors shrink-0" />
            </Link>
          ))}
        </div>
      </div>

      {/* Getting started banner (shown when no courses yet) */}
      {!isLoading && (stats?.totalCourses ?? 0) === 0 && (
        <div className="mt-6 bg-gradient-to-r from-blue-900/30 to-indigo-900/20 border border-blue-700/40 rounded-xl p-6">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-blue-400 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-semibold text-white mb-1">Get started in 3 steps</h3>
              <ol className="text-sm text-gray-400 space-y-1 list-decimal list-inside">
                <li>Create your first course under <Link to="/admin/courses" className="text-blue-400 hover:underline">Courses</Link></li>
                <li>Add videos and 5 quiz questions</li>
                <li>Invite learners by email — they get a link to register</li>
              </ol>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
