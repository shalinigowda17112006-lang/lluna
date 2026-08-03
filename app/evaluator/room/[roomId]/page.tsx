import React from 'react';
import { getSession } from '@/lib/auth';
import { dbService } from '@/lib/db-service';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Users, CheckCircle2, XCircle, ChevronRight, ArrowLeft, Award, Sliders } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

interface RoomPageProps {
  params: Promise<{ roomId: string }>;
}

export default async function EvaluatorRoomPage({ params }: RoomPageProps) {
  const { roomId } = await params;
  const numericRoomId = Number(roomId);

  const session = await getSession();
  if (!session || session.role !== 'evaluator' || !session.userId) {
    redirect('/login');
  }

  const rooms = await dbService.getRooms();
  const currentRoom = rooms.find((r) => r.id === numericRoomId);
  const students = await dbService.getStudentsByRoom(numericRoomId);

  if (!currentRoom) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar role="evaluator" userName={session.fullName} userEmail={session.email} />
        <div className="p-12 text-center text-ink-muted">Room not found.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="evaluator" userName={session.fullName} userEmail={session.email} />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="evaluator" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Back Navigation */}
          <Link
            href="/evaluator/dashboard"
            className="inline-flex items-center gap-1 text-xs font-semibold text-stone-600 hover:text-ink transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Assigned Rooms</span>
          </Link>

          {/* Room Header */}
          <div className="editorial-card p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Evaluation Venue
              </span>
              <h1 className="text-3xl font-serif font-semibold text-ink">
                {currentRoom.room_name}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <div className="px-3.5 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-800 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>{students.length} Candidates</span>
              </div>
            </div>
          </div>

          {/* Student Roster Cards */}
          <div className="space-y-4">
            <h2 className="text-xl font-serif font-medium text-ink">Candidate Evaluation Roster</h2>

            {students.length === 0 ? (
              <div className="editorial-card p-8 text-center text-xs text-ink-muted">
                No students currently assigned to this evaluation room.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {students.map((student, idx) => (
                  <Link
                    key={student.id}
                    href={`/evaluator/student/${student.id}`}
                    className="editorial-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group hover:border-stone-400 transition-all"
                  >
                    <div className="flex items-center gap-4">
                      <span className="w-7 h-7 rounded-full bg-stone-100 text-stone-600 text-xs font-mono font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>

                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-serif font-semibold text-ink group-hover:underline">
                            {student.student_name}
                          </h3>
                          <span className="font-mono text-[11px] bg-stone-100 text-stone-700 px-2 py-0.5 rounded border border-stone-200">
                            {student.usn}
                          </span>
                        </div>
                        <span className="text-xs text-stone-500">
                          Room: {currentRoom.room_name}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 self-end sm:self-auto">
                      {/* Attendance indicator */}
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border ${
                          student.attendance
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-stone-100 text-stone-500 border-stone-200'
                        }`}
                      >
                        {student.attendance ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Present</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3.5 h-3.5 text-stone-400" />
                            <span>Absent</span>
                          </>
                        )}
                      </span>

                      <div className="btn-pill-primary text-xs px-3.5 py-1.5 flex items-center gap-1">
                        <span>Evaluate Candidate</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
