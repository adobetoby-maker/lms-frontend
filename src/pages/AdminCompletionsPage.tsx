import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';
import { getAllCompletions } from '../api/admin';

export default function AdminCompletionsPage() {
  const { data: completions, isLoading, isError } = useQuery({
    queryKey: ['admin-completions'],
    queryFn: getAllCompletions,
  });

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center gap-2 mb-8">
        <Trophy className="w-6 h-6 text-green-400" />
        <div>
          <h1 className="text-2xl font-bold text-white">Completions</h1>
          <p className="text-gray-400 text-sm mt-0.5">All course completions across the platform</p>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : isError || !completions || completions.length === 0 ? (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-green-600/10 border border-green-600/20 rounded-2xl flex items-center justify-center mb-4">
            <Trophy className="w-7 h-7 text-green-400" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">No completions yet</h3>
          <p className="text-gray-500 text-sm max-w-xs">
            Completions appear here when learners pass the quiz at 80% or higher. Invite learners to get started.
          </p>
        </div>
      ) : (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl overflow-hidden">
          <div className="px-5 py-3 border-b border-[#2a2a4a]">
            <span className="text-gray-400 text-sm">{completions.length} completion{completions.length !== 1 ? 's' : ''}</span>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a4a]">
                <th className="text-left text-gray-400 font-medium px-5 py-3">User</th>
                <th className="text-left text-gray-400 font-medium px-3 py-3 hidden sm:table-cell">
                  Email
                </th>
                <th className="text-left text-gray-400 font-medium px-3 py-3">Course</th>
                <th className="text-left text-gray-400 font-medium px-5 py-3 hidden md:table-cell">
                  Completed At
                </th>
              </tr>
            </thead>
            <tbody>
              {completions.map((c, idx) => (
                <tr
                  key={idx}
                  className="border-b border-[#2a2a4a] last:border-0 hover:bg-[#1e1e38] transition-colors"
                >
                  <td className="px-5 py-3 text-white">
                    {c.firstName} {c.lastName}
                  </td>
                  <td className="px-3 py-3 text-gray-400 hidden sm:table-cell">{c.email}</td>
                  <td className="px-3 py-3 text-gray-300">{c.courseTitle}</td>
                  <td className="px-5 py-3 text-gray-500 hidden md:table-cell">
                    {new Date(c.completedAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
