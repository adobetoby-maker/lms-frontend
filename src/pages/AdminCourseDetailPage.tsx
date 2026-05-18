import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Video,
  HelpCircle,
  Users,
  Mail,
  AlertCircle,
  Check,
} from 'lucide-react';
import { getCourse } from '../api/courses';
import {
  addVideo,
  deleteVideo,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  inviteUser,
  getCourseEnrollments,
} from '../api/admin';
import { VideoType, EnrollmentStatus } from '../types';
import type { Question } from '../types';
import StatusBadge from '../components/StatusBadge';

// ── Schemas ──────────────────────────────────────────────────────────────────

const videoSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  type: z.number(),
  url: z.string().url('Please enter a valid URL'),
});
type VideoFormData = z.infer<typeof videoSchema>;

const questionSchema = z.object({
  text: z.string().min(1, 'Question text is required'),
  optionA: z.string().min(1, 'Option A is required'),
  optionB: z.string().min(1, 'Option B is required'),
  optionC: z.string().min(1, 'Option C is required'),
  optionD: z.string().min(1, 'Option D is required'),
  correctAnswer: z.enum(['A', 'B', 'C', 'D']),
});
type QuestionFormData = z.infer<typeof questionSchema>;

// ── Helpers ───────────────────────────────────────────────────────────────────

function SectionHeader({ icon: Icon, title }: { icon: React.ElementType; title: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="w-5 h-5 text-blue-400" />
      <h2 className="text-lg font-semibold text-white">{title}</h2>
    </div>
  );
}

const optionFields = ['optionA', 'optionB', 'optionC', 'optionD'] as const;
const optionLabels = ['A', 'B', 'C', 'D'] as const;

// ── Page ──────────────────────────────────────────────────────────────────────

export default function AdminCourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const courseId = parseInt(id ?? '0', 10);
  const queryClient = useQueryClient();

  const [showVideoForm, setShowVideoForm] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteMessage, setInviteMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // ── Queries ─────────────────────────────────────────────────────────────────

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => getCourse(courseId),
    enabled: !!courseId,
  });

  const { data: enrollments } = useQuery({
    queryKey: ['enrollments', courseId],
    queryFn: () => getCourseEnrollments(courseId),
    enabled: !!courseId,
  });

  // ── Forms ────────────────────────────────────────────────────────────────────

  const videoForm = useForm<VideoFormData>({
    defaultValues: { type: VideoType.YouTube, title: '', url: '' },
  });

  const questionForm = useForm<QuestionFormData>({
    resolver: zodResolver(questionSchema),
    defaultValues: { correctAnswer: 'A', text: '', optionA: '', optionB: '', optionC: '', optionD: '' },
  });

  // ── Mutations ────────────────────────────────────────────────────────────────

  const addVideoMutation = useMutation({
    mutationFn: (data: VideoFormData) => addVideo(courseId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      setShowVideoForm(false);
      videoForm.reset({ type: VideoType.YouTube, title: '', url: '' });
    },
  });

  const deleteVideoMutation = useMutation({
    mutationFn: deleteVideo,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['course', courseId] }),
  });

  const addQuestionMutation = useMutation({
    mutationFn: (data: QuestionFormData) => addQuestion(courseId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      setShowQuestionForm(false);
      questionForm.reset({ correctAnswer: 'A' });
    },
  });

  const updateQuestionMutation = useMutation({
    mutationFn: ({ qId, data }: { qId: number; data: QuestionFormData }) =>
      updateQuestion(qId, data),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['course', courseId] });
      setEditingQuestion(null);
      setShowQuestionForm(false);
      questionForm.reset({ correctAnswer: 'A' });
    },
  });

  const deleteQuestionMutation = useMutation({
    mutationFn: deleteQuestion,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ['course', courseId] }),
  });

  const inviteMutation = useMutation({
    mutationFn: (email: string) => inviteUser(courseId, email),
    onSuccess: () => {
      const sent = inviteEmail;
      setInviteEmail('');
      setInviteMessage({ type: 'success', text: `Invite sent to ${sent}` });
      void queryClient.invalidateQueries({ queryKey: ['enrollments', courseId] });
      setTimeout(() => setInviteMessage(null), 4000);
    },
    onError: () => {
      setInviteMessage({ type: 'error', text: 'Failed to send invite. Please try again.' });
    },
  });

  // ── Handlers ──────────────────────────────────────────────────────────────────

  const startEditQuestion = (q: Question) => {
    setEditingQuestion(q);
    questionForm.reset({
      text: q.text,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: 'A',
    });
    setShowQuestionForm(true);
  };

  const handleVideoSubmit = (data: VideoFormData) => {
    addVideoMutation.mutate(data);
  };

  const handleQuestionSubmit = (data: QuestionFormData) => {
    if (editingQuestion) {
      updateQuestionMutation.mutate({ qId: editingQuestion.id, data });
    } else {
      addQuestionMutation.mutate(data);
    }
  };

  const handleVideoTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    videoForm.setValue('type', parseInt(e.target.value, 10));
  };

  // ── Loading / error ───────────────────────────────────────────────────────────

  if (isLoading) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-900/30 border border-red-700 rounded-lg p-4 text-red-300">
          Course not found.
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────────

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Back */}
      <button
        onClick={() => navigate('/admin/courses')}
        className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to courses
      </button>

      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">{course.title}</h1>
        <p className="text-gray-400 mt-1">{course.description}</p>
      </div>

      {/* ── Videos ──────────────────────────────────────────────────────────── */}
      <section className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <SectionHeader icon={Video} title="Videos" />
          <button
            onClick={() => setShowVideoForm(!showVideoForm)}
            className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Video
          </button>
        </div>

        {showVideoForm && (
          <form
            onSubmit={videoForm.handleSubmit(handleVideoSubmit)}
            className="bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg p-4 mb-4 space-y-3"
          >
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Title</label>
                <input
                  {...videoForm.register('title', { required: 'Title is required' })}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Introduction"
                />
                {videoForm.formState.errors.title && (
                  <p className="text-red-400 text-xs mt-1">
                    {videoForm.formState.errors.title.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Type</label>
                <select
                  value={videoForm.watch('type')}
                  onChange={handleVideoTypeChange}
                  className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={VideoType.YouTube}>YouTube</option>
                  <option value={VideoType.Vimeo}>Vimeo</option>
                  <option value={VideoType.Upload}>Upload (URL)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">URL</label>
              <input
                {...videoForm.register('url', {
                  required: 'URL is required',
                  validate: (v) => {
                    try {
                      new URL(v);
                      return true;
                    } catch {
                      return 'Please enter a valid URL';
                    }
                  },
                })}
                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="https://www.youtube.com/watch?v=..."
              />
              {videoForm.formState.errors.url && (
                <p className="text-red-400 text-xs mt-1">
                  {videoForm.formState.errors.url.message}
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowVideoForm(false)}
                className="px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-[#2a2a4a] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addVideoMutation.isPending}
                className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                {addVideoMutation.isPending ? 'Adding…' : 'Add Video'}
              </button>
            </div>
          </form>
        )}

        {!course.videos || course.videos.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No videos yet</p>
        ) : (
          <div className="space-y-2">
            {course.videos.map((video) => (
              <div
                key={video.id}
                className="flex items-center justify-between bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg px-3 py-2.5"
              >
                <div>
                  <span className="text-white text-sm">{video.title}</span>
                  <span className="text-gray-500 text-xs ml-2">
                    {video.type === VideoType.YouTube
                      ? 'YouTube'
                      : video.type === VideoType.Vimeo
                        ? 'Vimeo'
                        : 'Upload'}
                  </span>
                </div>
                <button
                  onClick={() => deleteVideoMutation.mutate(video.id)}
                  disabled={deleteVideoMutation.isPending}
                  className="text-red-400 hover:text-red-300 p-1 rounded transition-colors disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Questions ────────────────────────────────────────────────────────── */}
      <section className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5 mb-5">
        <div className="flex items-center justify-between mb-4">
          <SectionHeader icon={HelpCircle} title="Quiz Questions" />
          <button
            onClick={() => {
              setEditingQuestion(null);
              questionForm.reset({ correctAnswer: 'A' });
              setShowQuestionForm(!showQuestionForm);
            }}
            className="flex items-center gap-1.5 text-blue-400 hover:text-blue-300 text-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Question
          </button>
        </div>

        {showQuestionForm && (
          <form
            onSubmit={questionForm.handleSubmit(handleQuestionSubmit)}
            className="bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg p-4 mb-4 space-y-3"
          >
            <div>
              <label className="block text-xs text-gray-400 mb-1">Question text</label>
              <textarea
                {...questionForm.register('text')}
                rows={2}
                className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                placeholder="What is the main purpose of…?"
              />
              {questionForm.formState.errors.text && (
                <p className="text-red-400 text-xs mt-1">
                  {questionForm.formState.errors.text.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              {optionFields.map((field, i) => (
                <div key={field}>
                  <label className="block text-xs text-gray-400 mb-1">
                    Option {optionLabels[i]}
                  </label>
                  <input
                    {...questionForm.register(field)}
                    className="w-full bg-[#1a1a2e] border border-[#2a2a4a] rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder={`Option ${optionLabels[i]}`}
                  />
                </div>
              ))}
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1">Correct answer</label>
              <div className="flex gap-3">
                {optionLabels.map((label) => (
                  <label key={label} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      {...questionForm.register('correctAnswer')}
                      type="radio"
                      value={label}
                      className="accent-blue-500"
                    />
                    <span className="text-sm text-gray-300">{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowQuestionForm(false);
                  setEditingQuestion(null);
                  questionForm.reset({ correctAnswer: 'A' });
                }}
                className="px-3 py-1.5 text-xs text-gray-400 hover:text-white border border-[#2a2a4a] rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={addQuestionMutation.isPending || updateQuestionMutation.isPending}
                className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg transition-colors"
              >
                {editingQuestion ? 'Update Question' : 'Add Question'}
              </button>
            </div>
          </form>
        )}

        {!course.questions || course.questions.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No questions yet</p>
        ) : (
          <div className="space-y-3">
            {course.questions.map((q, idx) => (
              <div key={q.id} className="bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg p-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-white text-sm font-medium">
                    {idx + 1}. {q.text}
                  </p>
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => startEditQuestion(q)}
                      className="text-blue-400 hover:text-blue-300 px-2 py-1 rounded transition-colors text-xs"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteQuestionMutation.mutate(q.id)}
                      disabled={deleteQuestionMutation.isPending}
                      className="text-red-400 hover:text-red-300 p-1 rounded transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1 mt-2">
                  {optionLabels.map((label, i) => (
                    <span key={label} className="text-gray-400 text-xs">
                      {label}) {q[optionFields[i]]}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ── Invite & Enrollments ─────────────────────────────────────────────── */}
      <section className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-5">
        <div className="mb-4">
          <SectionHeader icon={Users} title="Invite & Enrollments" />
        </div>

        {/* Invite form */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
            <input
              type="email"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              className="w-full bg-[#0f0f1a] border border-[#2a2a4a] rounded-lg pl-9 pr-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="employee@company.com"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && inviteEmail) {
                  e.preventDefault();
                  inviteMutation.mutate(inviteEmail);
                }
              }}
            />
          </div>
          <button
            onClick={() => inviteEmail && inviteMutation.mutate(inviteEmail)}
            disabled={!inviteEmail || inviteMutation.isPending}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            {inviteMutation.isPending ? 'Sending…' : 'Send Invite'}
          </button>
        </div>

        {/* Invite feedback */}
        {inviteMessage && (
          <div
            className={`flex items-center gap-2 rounded-lg p-2.5 mb-3 text-sm ${
              inviteMessage.type === 'success'
                ? 'bg-green-900/30 border border-green-700 text-green-300'
                : 'bg-red-900/30 border border-red-700 text-red-300'
            }`}
          >
            {inviteMessage.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            {inviteMessage.text}
          </div>
        )}

        {/* Enrollments table */}
        {!enrollments || enrollments.length === 0 ? (
          <p className="text-gray-500 text-sm text-center py-4">No enrollments yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#2a2a4a]">
                  <th className="text-left text-gray-400 font-medium py-2 pr-4">Email</th>
                  <th className="text-left text-gray-400 font-medium py-2 pr-4 hidden sm:table-cell">
                    Name
                  </th>
                  <th className="text-left text-gray-400 font-medium py-2 pr-4">Status</th>
                  <th className="text-left text-gray-400 font-medium py-2 pr-4 hidden md:table-cell">
                    Invited
                  </th>
                  <th className="text-left text-gray-400 font-medium py-2 hidden md:table-cell">
                    Completed
                  </th>
                </tr>
              </thead>
              <tbody>
                {enrollments.map((e) => (
                  <tr key={e.userId} className="border-b border-[#2a2a4a] last:border-0">
                    <td className="py-3 pr-4 text-gray-300">{e.email}</td>
                    <td className="py-3 pr-4 text-gray-300 hidden sm:table-cell">
                      {e.firstName} {e.lastName}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="py-3 pr-4 text-gray-500 text-xs hidden md:table-cell">
                      {new Date(e.invitedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-gray-500 text-xs hidden md:table-cell">
                      {e.completedAt ? new Date(e.completedAt).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

// Silence unused import warning — EnrollmentStatus is used via StatusBadge's type
const _unused = EnrollmentStatus.Invited;
void _unused;
