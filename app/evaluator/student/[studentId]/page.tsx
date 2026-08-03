'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Student, Rubric, StudentMark, EvaluationComment } from '@/types/database';
import { dbService } from '@/lib/db-service';
import { ArrowLeft, CheckCircle2, XCircle, Save, MessageSquare, Award, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface StudentDetailPageProps {
  params: Promise<{ studentId: string }>;
}

export default function EvaluatorStudentPage({ params }: StudentDetailPageProps) {
  const { studentId } = use(params);
  const numericStudentId = Number(studentId);
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [attendance, setAttendance] = useState<boolean>(false);
  const [marksMap, setMarksMap] = useState<Record<number, number>>({});
  const [comment, setComment] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<number, string>>({});

  // Evaluator ID (from session or default fallback 1)
  const evaluatorId = 1;

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [fetchedStudent, fetchedRubrics, existingMarks, existingComment] = await Promise.all([
          dbService.getStudentById(numericStudentId),
          dbService.getActiveRubrics(),
          dbService.getStudentMarks(numericStudentId, evaluatorId),
          dbService.getStudentComment(numericStudentId, evaluatorId),
        ]);

        if (fetchedStudent) {
          setStudent(fetchedStudent);
          setAttendance(fetchedStudent.attendance);
        }

        setRubrics(fetchedRubrics);

        // Prepopulate marks
        const mObj: Record<number, number> = {};
        fetchedRubrics.forEach((r) => {
          const found = existingMarks.find((m) => m.rubric_id === r.id);
          mObj[r.id] = found ? found.marks : 0;
        });
        setMarksMap(mObj);

        if (existingComment) {
          setComment(existingComment.comment);
        }
      } catch (error) {
        toast.error('Failed to load candidate evaluation data');
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [numericStudentId]);

  const handleAttendanceToggle = async (newVal: boolean) => {
    setAttendance(newVal);
    if (student) {
      setStudent({ ...student, attendance: newVal });
      try {
        await dbService.updateStudentAttendance(student.id, newVal);
        toast.success(`Attendance updated to ${newVal ? 'Present' : 'Absent'}`);
      } catch (e) {
        toast.error('Failed to update attendance');
      }
    }
  };

  const handleMarkChange = (rubricId: number, valStr: string, maxMarks: number) => {
    const val = Number(valStr);
    const errorsCopy = { ...validationErrors };

    if (isNaN(val) || val < 0) {
      errorsCopy[rubricId] = 'Marks cannot go below zero (0)';
    } else if (val > maxMarks) {
      errorsCopy[rubricId] = `Marks cannot exceed maximum limit of ${maxMarks}`;
    } else {
      delete errorsCopy[rubricId];
    }

    setValidationErrors(errorsCopy);
    setMarksMap((prev) => ({ ...prev, [rubricId]: val }));
  };

  const handleSaveEvaluation = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(validationErrors).length > 0) {
      toast.error('Please fix validation errors before saving evaluation scores');
      return;
    }

    setSaving(true);
    try {
      await dbService.saveEvaluation(numericStudentId, evaluatorId, marksMap, comment);
      toast.success('Evaluation marks and feedback saved successfully!');
    } catch (error) {
      toast.error('Failed to save evaluation evaluation score');
    } finally {
      setSaving(false);
    }
  };

  // Compute total score dynamically
  const currentTotalMarks = Object.values(marksMap).reduce((sum, val) => sum + (isNaN(val) ? 0 : val), 0);
  const maxPossibleScore = rubrics.reduce((sum, r) => sum + r.max_marks, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar role="evaluator" />
        <div className="p-12 text-center text-xs text-ink-muted">Loading candidate evaluation form...</div>
      </div>
    );
  }

  if (!student) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar role="evaluator" />
        <div className="p-12 text-center text-xs text-ink-muted">Student candidate not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="evaluator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="evaluator" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Back Navigation */}
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Room Roster</span>
          </button>

          {/* Student Banner */}
          <div className="editorial-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="font-mono text-xs bg-stone-100 text-stone-800 px-2.5 py-1 rounded border border-stone-200 font-semibold">
                  {student.usn}
                </span>
                <span className="text-xs text-stone-500 font-medium">{student.room_name}</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-ink">
                {student.student_name}
              </h1>
            </div>

            {/* Attendance Switch Toggle */}
            <div className="flex items-center gap-3 bg-stone-50 p-3 rounded-2xl border border-stone-200/80">
              <div className="text-right">
                <span className="block text-xs font-semibold text-ink">Attendance</span>
                <span className="text-[10px] text-stone-500">
                  {attendance ? 'Present for evaluation' : 'Marked absent'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => handleAttendanceToggle(!attendance)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  attendance ? 'bg-emerald-600' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
                    attendance ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Dynamic Rubrics Form */}
          <form onSubmit={handleSaveEvaluation} className="space-y-8">
            <div className="editorial-card p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-editorial-hairline pb-4">
                <h2 className="text-2xl font-serif font-medium text-ink">
                  Dynamic Evaluation Rubrics
                </h2>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-stone-600" />
                  <span className="font-mono text-xs font-bold bg-stone-100 px-2.5 py-1 rounded border border-stone-200">
                    Total: {currentTotalMarks} / {maxPossibleScore}
                  </span>
                </div>
              </div>

              {/* Rubric Fields List */}
              <div className="space-y-6">
                {rubrics.map((rubric) => {
                  const error = validationErrors[rubric.id];
                  const currentVal = marksMap[rubric.id] ?? 0;

                  return (
                    <div
                      key={rubric.id}
                      className="p-5 rounded-2xl bg-stone-50/60 border border-stone-200/70 space-y-3 transition-all"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-serif font-semibold text-ink">
                            {rubric.title}
                          </h3>
                          <span className="text-xs text-stone-500">
                            Maximum Allowable: <strong className="text-stone-800">{rubric.max_marks} Marks</strong>
                          </span>
                        </div>

                        {/* Mark Input */}
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            max={rubric.max_marks}
                            value={currentVal}
                            onChange={(e) =>
                              handleMarkChange(rubric.id, e.target.value, rubric.max_marks)
                            }
                            className={`w-24 px-3 py-2 rounded-xl border text-sm font-mono font-semibold text-center focus:outline-none focus:ring-2 ${
                              error
                                ? 'border-red-400 bg-red-50 text-red-700 focus:ring-red-300'
                                : 'border-stone-200 bg-white text-stone-900 focus:ring-stone-900/10'
                            }`}
                          />
                          <span className="text-xs font-semibold text-stone-400">/ {rubric.max_marks}</span>
                        </div>
                      </div>

                      {/* Error Display */}
                      {error && (
                        <div className="flex items-center gap-1.5 text-xs text-red-600 pt-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{error}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Qualitative Comment Box */}
            <div className="editorial-card p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-editorial-hairline pb-3">
                <MessageSquare className="w-4 h-4 text-stone-700" />
                <h3 className="text-lg font-serif font-semibold text-ink">
                  Evaluator Remarks & Observations
                </h3>
              </div>

              <textarea
                rows={4}
                placeholder="Enter feedback regarding presentation quality, project innovation, implementation defense..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full p-4 rounded-xl border border-stone-200 text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-900/10 bg-stone-50/50 resize-y"
              />
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end gap-4">
              <button
                type="submit"
                disabled={saving || Object.keys(validationErrors).length > 0}
                className="btn-pill-primary py-3 px-6 text-sm flex items-center gap-2 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Scores...' : 'Save Candidate Marks'}</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
