import { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import ReactPlayer from 'react-player';
import type { OnProgressProps } from 'react-player/base';
import { CheckCircle, Lock, RefreshCw, ArrowLeft, AlertCircle } from 'lucide-react';
import { getCourse, getMyCourses, updateProgress } from '../api/courses';
import { getQuiz, submitQuiz } from '../api/quiz';
import { EnrollmentStatus } from '../types';

export default function CoursePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const courseId = parseInt(id ?? '0', 10);
  const queryClient = useQueryClient();

  const [videoWatched, setVideoWatched] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizResult, setQuizResult] = useState<{
    score: number;
    passed: boolean;
    correctCount: number;
    totalCount: number;
  } | null>(null);
  const [quizError, setQuizError] = useState('');

  const lastProgressUpdate = useRef(0);
  const playerRef = useRef<ReactPlayer | null>(null);

  // Fetch course
  const { data: course, isLoading: courseLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => getCourse(courseId),
    enabled: !!courseId,
  });

  // Fetch enrollments to get current status
  const { data: enrollments } = useQuery({
    queryKey: ['my-courses'],
    queryFn: getMyCourses,
  });

  const enrollment = enrollments?.find((e) => e.courseId === courseId);

  // Fetch quiz questions
  const { data: questions } = useQuery({
    queryKey: ['quiz', courseId],
    queryFn: () => getQuiz(courseId),
    enabled: !!courseId,
  });

  // Sync videoWatched from enrollment
  useEffect(() => {
    if (enrollment?.videoWatched) {
      setVideoWatched(true);
    }
  }, [enrollment?.videoWatched]);

  // Progress mutation
  const progressMutation = useMutation({
    mutationFn: ({ seconds, watched }: { seconds: number; watched: boolean }) =>
      updateProgress(courseId, seconds, watched),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['my-courses'] });
    },
  });

  // Quiz mutation
  const quizMutation = useMutation({
    mutationFn: (answers: Record<number, string>) => submitQuiz(courseId, answers),
    onSuccess: (result) => {
      setQuizResult(result);
      void queryClient.invalidateQueries({ queryKey: ['my-courses'] });
    },
    onError: () => {
      setQuizError('Failed to submit quiz. Please try again.');
    },
  });

  const handleProgress = useCallback(
    (state: OnProgressProps) => {
      const now = Date.now();
      // Only call API every 10 seconds
      if (now - lastProgressUpdate.current < 10000) return;
      lastProgressUpdate.current = now;

      const duration = playerRef.current?.getDuration() ?? 0;
      const watched = duration > 0 && state.playedSeconds / duration >= 0.95;

      if (watched && !videoWatched) {
        setVideoWatched(true);
      }

      progressMutation.mutate({ seconds: Math.floor(state.playedSeconds), watched });
    },
    [progressMutation, videoWatched]
  );

  const handleQuizSubmit = () => {
    if (!questions) return;
    const unanswered = questions.filter((q) => !quizAnswers[q.id]);
    if (unanswered.length > 0) {
      setQuizError(`Please answer all questions (${unanswered.length} remaining).`);
      return;
    }
    setQuizError('');
    quizMutation.mutate(quizAnswers);
  };

  const handleRetry = () => {
    setQuizResult(null);
    setQuizAnswers({});
    setQuizError('');
  };

  if (courseLoading) {
    return (
      <div className="flex items-center justify-center h-64">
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

  const alreadyPassed = enrollment?.status === EnrollmentStatus.Passed;
  const quizLocked = course.requireFullVideoWatch && !videoWatched;
  const firstVideo = course.videos?.[0];

  const optionLabels = ['A', 'B', 'C', 'D'] as const;
  const optionKeys = ['optionA', 'optionB', 'optionC', 'optionD'] as const;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <button
        onClick={() => navigate('/dashboard')}
        className="flex items-center gap-1.5 text-gray-400 hover:text-white text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to dashboard
      </button>

      {/* Course header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold text-white">{course.title}</h1>
          {alreadyPassed && (
            <span className="inline-flex items-center gap-1 bg-green-900/50 text-green-300 border border-green-700 px-2.5 py-0.5 rounded-full text-xs font-medium">
              <CheckCircle className="w-3.5 h-3.5" />
              Completed
            </span>
          )}
        </div>
        <p className="text-gray-400">{course.description}</p>
      </div>

      {/* Video section */}
      {firstVideo && (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl overflow-hidden mb-6">
          <div className="p-4 border-b border-[#2a2a4a]">
            <h2 className="font-medium text-white text-sm">{firstVideo.title}</h2>
          </div>
          <div className="aspect-video bg-black">
            <ReactPlayer
              ref={playerRef}
              url={firstVideo.url}
              width="100%"
              height="100%"
              controls
              onProgress={handleProgress}
              progressInterval={5000}
            />
          </div>
          {course.requireFullVideoWatch && (
            <div className="px-4 py-2 border-t border-[#2a2a4a]">
              {videoWatched ? (
                <p className="text-green-400 text-xs flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Video complete — quiz unlocked
                </p>
              ) : (
                <p className="text-yellow-400 text-xs">Watch to 95% to unlock the quiz</p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quiz section */}
      {alreadyPassed ? (
        <div className="bg-green-900/20 border border-green-700 rounded-xl p-6 flex items-center gap-4">
          <CheckCircle className="w-8 h-8 text-green-400 shrink-0" />
          <div>
            <h3 className="text-green-300 font-semibold">Course Completed</h3>
            <p className="text-green-400/70 text-sm mt-0.5">
              You have already passed this course. A completion email has been sent.
            </p>
          </div>
        </div>
      ) : quizLocked ? (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-8 flex flex-col items-center text-center">
          <div className="w-12 h-12 bg-[#0f0f1a] rounded-xl flex items-center justify-center mb-4 border border-[#2a2a4a]">
            <Lock className="w-6 h-6 text-gray-500" />
          </div>
          <h3 className="text-white font-semibold mb-1">Quiz Locked</h3>
          <p className="text-gray-400 text-sm">Complete the video above to unlock the quiz.</p>
        </div>
      ) : quizResult ? (
        /* Quiz results */
        <div
          className={`rounded-xl border p-6 ${
            quizResult.passed
              ? 'bg-green-900/20 border-green-700'
              : 'bg-red-900/20 border-red-700'
          }`}
        >
          <div className="flex items-center gap-3 mb-4">
            {quizResult.passed ? (
              <CheckCircle className="w-8 h-8 text-green-400" />
            ) : (
              <AlertCircle className="w-8 h-8 text-red-400" />
            )}
            <div>
              <h3
                className={`text-lg font-bold ${
                  quizResult.passed ? 'text-green-300' : 'text-red-300'
                }`}
              >
                {quizResult.passed ? 'Passed!' : 'Not Passed'}
              </h3>
              <p
                className={`text-sm ${quizResult.passed ? 'text-green-400/80' : 'text-red-400/80'}`}
              >
                {quizResult.correctCount}/{quizResult.totalCount} correct —{' '}
                {Math.round(quizResult.score * 100)}%
              </p>
            </div>
          </div>

          {quizResult.passed ? (
            <p className="text-green-300 text-sm">
              Congratulations! A completion email has been sent to you.
            </p>
          ) : (
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 bg-red-700 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Retry Quiz
            </button>
          )}
        </div>
      ) : questions && questions.length > 0 ? (
        /* Quiz form */
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-5">Knowledge Check</h2>

          <div className="space-y-6">
            {questions.map((question, index) => (
              <div key={question.id}>
                <p className="text-white font-medium mb-3">
                  {index + 1}. {question.text}
                </p>
                <div className="space-y-2">
                  {optionLabels.map((label, i) => {
                    const value = question[optionKeys[i]];
                    const isSelected = quizAnswers[question.id] === label;
                    return (
                      <label
                        key={label}
                        className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-blue-500 bg-blue-900/30'
                            : 'border-[#2a2a4a] hover:border-[#3a3a5a] hover:bg-[#1f1f35]'
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          value={label}
                          checked={isSelected}
                          onChange={() =>
                            setQuizAnswers((prev) => ({ ...prev, [question.id]: label }))
                          }
                          className="sr-only"
                        />
                        <span
                          className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${
                            isSelected
                              ? 'border-blue-500 bg-blue-500 text-white'
                              : 'border-gray-600 text-gray-500'
                          }`}
                        >
                          {label}
                        </span>
                        <span className={`text-sm ${isSelected ? 'text-white' : 'text-gray-300'}`}>
                          {value}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {quizError && (
            <div className="flex items-center gap-2 bg-red-900/30 border border-red-700 rounded-lg p-3 mt-4">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-red-300 text-sm">{quizError}</p>
            </div>
          )}

          <button
            onClick={handleQuizSubmit}
            disabled={quizMutation.isPending}
            className="w-full mt-5 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg transition-colors"
          >
            {quizMutation.isPending ? 'Submitting…' : 'Submit Quiz'}
          </button>
        </div>
      ) : (
        <div className="bg-[#1a1a2e] border border-[#2a2a4a] rounded-xl p-6 text-center text-gray-500 text-sm">
          No quiz assigned to this course yet.
        </div>
      )}
    </div>
  );
}
