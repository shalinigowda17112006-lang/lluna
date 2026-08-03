import React from 'react';
import { getSession } from '@/lib/auth';
import { dbService } from '@/lib/db-service';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { DoorClosed, Users, ArrowUpRight, ShieldCheck, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

export default async function EvaluatorDashboardPage() {
  const session = await getSession();
  if (!session || session.role !== 'evaluator' || !session.userId) {
    redirect('/login');
  }

  const assignedRooms = await dbService.getAssignedRoomsForEvaluator(session.userId);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="evaluator" userName={session.fullName} userEmail={session.email} />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="evaluator" />

        <main className="flex-1 p-6 sm:p-10 space-y-10">
          {/* Header */}
          <div className="space-y-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Evaluator Workspace
            </span>
            <h1 className="text-4xl sm:text-5xl font-serif text-ink font-medium tracking-tight">
              Assigned Evaluation Rooms
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed max-w-2xl">
              Welcome, {session.fullName || 'Faculty Member'}. Select one of your assigned evaluation rooms below to grade candidates using dynamic rubric scoring.
            </p>
          </div>

          {/* Assigned Rooms Grid */}
          {assignedRooms.length === 0 ? (
            <div className="editorial-card p-12 text-center space-y-3">
              <DoorClosed className="w-8 h-8 text-stone-300 mx-auto" />
              <h3 className="text-xl font-serif font-medium text-ink">No Rooms Assigned</h3>
              <p className="text-xs text-ink-muted max-w-md mx-auto">
                You do not currently have any evaluation rooms assigned to your evaluator account. Please contact the administrator.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assignedRooms.map((room) => (
                <Link
                  key={room.id}
                  href={`/evaluator/room/${room.id}`}
                  className="editorial-card p-6 flex flex-col justify-between space-y-6 group hover:border-stone-400 transition-all"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-stone-900 text-stone-50 flex items-center justify-center">
                          <DoorClosed className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-serif font-semibold text-ink group-hover:underline">
                            {room.room_name}
                          </h3>
                          <span className="text-[11px] text-stone-500 font-medium">
                            Venue ID #{room.id}
                          </span>
                        </div>
                      </div>

                      <div className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>{room.student_count || 0} Candidates</span>
                      </div>
                    </div>

                    <p className="text-xs text-ink-muted leading-relaxed">
                      Grade candidates assigned to this room using dynamic evaluation rubric criteria.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-editorial-hairline flex items-center justify-between text-xs font-semibold text-stone-900">
                    <span className="text-stone-500 text-[11px] font-normal">Click to open room roster</span>
                    <div className="flex items-center gap-1">
                      <span>Enter Evaluation Room</span>
                      <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
