import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Plus, Pencil, Trash2, X, BookOpen, ChevronRight } from 'lucide-react';
import { getAdminCourses, createCourse, deleteCourse, updateCourse } from '../api/admin';
import type { Course } from '../types';

const courseSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
});
type CourseFormData = z.infer<typeof courseSchema>;

function ToggleSwitch({
  checked,
  onChange,
  disabled,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
        checked ? 'bg-blue-600' : 'bg-gray-600'
      } disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <span
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg transition duration-200 ease-in-out ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function AdminCoursesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<number | null>(null);

  const { data: courses, isLoading } = useQuery({
    queryKey: ['admin-courses'],
    queryFn: getAdminCourses,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CourseFormData>({ resolver: zodResolver(courseSchema) });

  const createMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setShowModal(false);
      reset();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
      void queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
      setDeleteConfirm(null);
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, requireFullVideoWatch }: { id: number; requireFullVideoWatch: boolean }) =>
      updateCourse(id, { requireFullVideoWatch }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['admin-courses'] });
    },
  });

  const onSubmit = (data: CourseFormData) => {
    createMutation.mutate(data);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Courses</h1>
          <p className="text-gray-400 text-sm mt-0.5">Manage your training courses</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Course
        </button>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !courses || courses.length === 0 ? (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-12 flex flex-col items-center text-center">
          <div className="w-14 h-14 bg-blue-600/10 border border-blue-600/20 rounded-2xl flex items-center justify-center mb-4">
            <BookOpen className="w-7 h-7 text-blue-400" />
          </div>
          <h3 className="text-white font-semibold text-lg mb-2">Create your first course</h3>
          <p className="text-gray-500 text-sm max-w-xs mb-6">
            Build a training module with videos and a 5-question quiz. Learners get invited by email and track their progress here.
          </p>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Course
          </button>
        </div>
      ) : (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[#2a2a4a]">
                <th className="text-left text-gray-400 font-medium px-5 py-3">Title</th>
                <th className="text-center text-gray-400 font-medium px-3 py-3 hidden sm:table-cell">
                  Videos
                </th>
                <th className="text-center text-gray-400 font-medium px-3 py-3 hidden md:table-cell">
                  Questions
                </th>
                <th className="text-center text-gray-400 font-medium px-3 py-3 hidden lg:table-cell">
                  Require Full Watch
                </th>
                <th className="text-center text-gray-400 font-medium px-3 py-3 hidden sm:table-cell">
                  Active
                </th>
                <th className="text-right text-gray-400 font-medium px-5 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course: Course) => (
                <tr
                  key={course.id}
                  className="border-b border-[#2a2a4a] last:border-0 hover:bg-[#1e1e38] transition-colors"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-white">{course.title}</div>
                    <div className="text-gray-500 text-xs mt-0.5 line-clamp-1">
                      {course.description}
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center text-gray-300 hidden sm:table-cell">
                    {course.videos?.length ?? 0}
                  </td>
                  <td className="px-3 py-4 text-center text-gray-300 hidden md:table-cell">
                    {course.questions?.length ?? 0}
                  </td>
                  <td className="px-3 py-4 text-center hidden lg:table-cell">
                    <div className="flex justify-center">
                      <ToggleSwitch
                        checked={course.requireFullVideoWatch}
                        onChange={(val) =>
                          toggleMutation.mutate({
                            id: course.id,
                            requireFullVideoWatch: val,
                          })
                        }
                        disabled={toggleMutation.isPending}
                      />
                    </div>
                  </td>
                  <td className="px-3 py-4 text-center hidden sm:table-cell">
                    <span
                      className={`inline-block w-2 h-2 rounded-full ${
                        course.isActive ? 'bg-green-400' : 'bg-gray-600'
                      }`}
                    />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => navigate(`/admin/courses/${course.id}`)}
                        className="flex items-center gap-1 text-blue-400 hover:text-blue-300 text-xs px-2 py-1 rounded hover:bg-blue-900/30 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Edit</span>
                        <ChevronRight className="w-3.5 h-3.5 hidden sm:inline" />
                      </button>
                      <button
                        onClick={() => setDeleteConfirm(course.id)}
                        className="flex items-center gap-1 text-red-400 hover:text-red-300 text-xs px-2 py-1 rounded hover:bg-red-900/30 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Course Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-white">New Course</h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  reset();
                }}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Course title
                </label>
                <input
                  {...register('title')}
                  type="text"
                  className="w-full bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="e.g. Safety Training 2024"
                />
                {errors.title && (
                  <p className="text-red-400 text-xs mt-1">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Description
                </label>
                <textarea
                  {...register('description')}
                  rows={3}
                  className="w-full bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg px-3.5 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition resize-none"
                  placeholder="Brief description of this course…"
                />
                {errors.description && (
                  <p className="text-red-400 text-xs mt-1">{errors.description.message}</p>
                )}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    reset();
                  }}
                  className="flex-1 bg-[#0f0f1a] hover:bg-[#1f1f35] border border-[#2a2a4a] text-gray-300 py-2.5 rounded-lg text-sm transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
                >
                  {createMutation.isPending ? 'Creating…' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteConfirm !== null && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4">
          <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-lg font-semibold text-white mb-2">Delete Course</h2>
            <p className="text-gray-400 text-sm mb-5">
              Are you sure you want to delete this course? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-[#0f0f1a] hover:bg-[#1f1f35] border border-[#2a2a4a] text-gray-300 py-2.5 rounded-lg text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => deleteMutation.mutate(deleteConfirm)}
                disabled={deleteMutation.isPending}
                className="flex-1 bg-red-700 hover:bg-red-600 disabled:opacity-50 text-white py-2.5 rounded-lg text-sm font-medium transition-colors"
              >
                {deleteMutation.isPending ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
