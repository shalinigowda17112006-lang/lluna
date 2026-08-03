'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { StudentResult, Rubric } from '@/types/database';
import { dbService } from '@/lib/db-service';
import { Download, Award, Search, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminResultsPage() {
  const [results, setResults] = useState<StudentResult[]>([]);
  const [rubrics, setRubrics] = useState<Rubric[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterText, setFilterText] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedResults, fetchedRubrics] = await Promise.all([
        dbService.getAllStudentResults(),
        dbService.getActiveRubrics(),
      ]);
      setResults(fetchedResults);
      setRubrics(fetchedRubrics);
    } catch (error) {
      toast.error('Failed to load evaluation results');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExportCSV = () => {
    window.open('/api/export/csv', '_blank');
    toast.success('CSV export initiated');
  };

  const filteredResults = results.filter((res) => {
    const q = filterText.toLowerCase();
    return (
      res.student.usn.toLowerCase().includes(q) ||
      res.student.student_name.toLowerCase().includes(q) ||
      (res.student.room_name && res.student.room_name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="admin" userName="System Administrator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="admin" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Header & CSV Export Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-serif text-ink font-medium tracking-tight">
                Consolidated Evaluation Results
              </h1>
              <p className="text-xs text-ink-muted">
                Dynamic score summaries across active evaluation rubrics with total marks.
              </p>
            </div>

            <button
              onClick={handleExportCSV}
              className="btn-pill-primary text-xs px-4 py-2.5 flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV Spreadsheet</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="editorial-card p-4 flex items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search candidate USN, name, room..."
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-900 bg-stone-50/50"
              />
            </div>

            <div className="text-xs text-stone-600 font-medium hidden sm:block">
              Showing <strong className="text-ink">{filteredResults.length}</strong> candidates
            </div>
          </div>

          {/* Results Table */}
          <div className="editorial-card overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-ink-muted">Loading evaluation results...</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-stone-50/80 border-b border-editorial-hairline text-ink-muted uppercase">
                    <tr>
                      <th className="px-6 py-3.5 font-semibold">USN</th>
                      <th className="px-6 py-3.5 font-semibold">Candidate Name</th>
                      <th className="px-6 py-3.5 font-semibold">Venue</th>
                      <th className="px-6 py-3.5 font-semibold">Attendance</th>
                      {rubrics.map((rubric) => (
                        <th key={rubric.id} className="px-4 py-3.5 font-semibold text-center">
                          {rubric.title}
                          <span className="block text-[9px] text-stone-400 font-normal">
                            Max {rubric.max_marks}
                          </span>
                        </th>
                      ))}
                      <th className="px-6 py-3.5 font-semibold text-right">Total Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-editorial-hairline">
                    {filteredResults.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5 + rubrics.length}
                          className="px-6 py-12 text-center text-ink-muted"
                        >
                          No evaluation records found.
                        </td>
                      </tr>
                    ) : (
                      filteredResults.map((res) => (
                        <tr key={res.student.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="px-6 py-4 font-mono font-medium text-stone-800">
                            {res.student.usn}
                          </td>
                          <td className="px-6 py-4 font-semibold text-ink">
                            {res.student.student_name}
                          </td>
                          <td className="px-6 py-4 text-stone-600 font-medium">
                            {res.student.room_name || 'N/A'}
                          </td>
                          <td className="px-6 py-4">
                            {res.student.attendance ? (
                              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                Present
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-stone-400 font-medium">
                                <XCircle className="w-3.5 h-3.5 text-stone-400" />
                                Absent
                              </span>
                            )}
                          </td>

                          {/* Dynamic Rubric Mark Cells */}
                          {rubrics.map((rubric) => {
                            const score = res.marks[rubric.id];
                            return (
                              <td key={rubric.id} className="px-4 py-4 text-center font-mono">
                                {score !== undefined ? (
                                  <span className="font-semibold text-stone-800 bg-stone-100 px-2 py-0.5 rounded">
                                    {score}
                                  </span>
                                ) : (
                                  <span className="text-stone-300">-</span>
                                )}
                              </td>
                            );
                          })}

                          {/* Total calculated marks */}
                          <td className="px-6 py-4 text-right">
                            <span className="font-mono text-sm font-bold text-stone-900 bg-stone-100 border border-stone-200 px-2.5 py-1 rounded-lg">
                              {res.totalMarks} / {res.maxPossibleMarks}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
