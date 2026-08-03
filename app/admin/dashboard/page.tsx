import React from 'react';
import { getSession } from '@/lib/auth';
import { dbService } from '@/lib/db-service';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Users, DoorClosed, UserCheck, Percent, ArrowUpRight, Award, Sliders } from 'lucide-react';
import Link from 'next/link';

export default async function AdminDashboardPage() {
  const session = await getSession();
  const stats = await dbService.getDashboardStats();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="admin" userName="System Administrator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="admin" />

        <main className="flex-1 p-6 sm:p-10 space-y-12">
          {/* Header Section */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Overview & Analytics
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif text-ink font-medium tracking-tight">
              Evaluation Command Center
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed max-w-2xl">
              Monitor overall room distribution, evaluator assignments, student attendance metrics, and evaluation rubric criteria in real time.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Stat Card 1 */}
            <div className="editorial-card p-6 space-y-4 hover:border-stone-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Total Students
                </span>
                <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-800">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-serif font-semibold text-ink">{stats.totalStudents}</p>
                <p className="text-xs text-ink-muted">Registered for evaluation</p>
              </div>
            </div>

            {/* Stat Card 2 */}
            <div className="editorial-card p-6 space-y-4 hover:border-stone-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Total Rooms
                </span>
                <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-800">
                  <DoorClosed className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-serif font-semibold text-ink">{stats.totalRooms}</p>
                <p className="text-xs text-ink-muted">Active evaluation venues</p>
              </div>
            </div>

            {/* Stat Card 3 */}
            <div className="editorial-card p-6 space-y-4 hover:border-stone-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Total Evaluators
                </span>
                <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-800">
                  <UserCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-serif font-semibold text-ink">{stats.totalEvaluators}</p>
                <p className="text-xs text-ink-muted">Assigned academic faculty</p>
              </div>
            </div>

            {/* Stat Card 4 */}
            <div className="editorial-card p-6 space-y-4 hover:border-stone-300 transition-all">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Average Attendance
                </span>
                <div className="w-9 h-9 rounded-full bg-stone-100 flex items-center justify-center text-stone-800">
                  <Percent className="w-4 h-4" />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-4xl font-serif font-semibold text-ink">{stats.averageAttendance}%</p>
                <p className="text-xs text-ink-muted">Overall student turnout rate</p>
              </div>
            </div>
          </div>

          {/* Quick Actions & Shortcut Grid */}
          <div className="space-y-6">
            <h2 className="text-2xl font-serif font-medium text-ink">Quick Management Shortcuts</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Link
                href="/admin/students"
                className="editorial-card p-6 flex flex-col justify-between group hover:border-stone-400 transition-all"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-full bg-stone-900 text-stone-50 flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-ink group-hover:underline">
                    Manage Students
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    View student roster, search by USN, sort columns, paginate, and update attendance states.
                  </p>
                </div>
                <div className="pt-6 flex items-center text-xs font-semibold text-stone-900 gap-1">
                  <span>Open Roster</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>

              <Link
                href="/admin/rubrics"
                className="editorial-card p-6 flex flex-col justify-between group hover:border-stone-400 transition-all"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-full bg-stone-900 text-stone-50 flex items-center justify-center">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-ink group-hover:underline">
                    Dynamic Rubrics
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Configure dynamic rubric titles, maximum mark caps, display ordering, and criteria presets.
                  </p>
                </div>
                <div className="pt-6 flex items-center text-xs font-semibold text-stone-900 gap-1">
                  <span>Manage Rubrics</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>

              <Link
                href="/admin/results"
                className="editorial-card p-6 flex flex-col justify-between group hover:border-stone-400 transition-all"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-full bg-stone-900 text-stone-50 flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-ink group-hover:underline">
                    Master Results & Export
                  </h3>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    Access calculated marks breakdown across all rubrics and export comprehensive CSV spreadsheets.
                  </p>
                </div>
                <div className="pt-6 flex items-center text-xs font-semibold text-stone-900 gap-1">
                  <span>Export CSV Results</span>
                  <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
