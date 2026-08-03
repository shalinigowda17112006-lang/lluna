'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Room, Evaluator } from '@/types/database';
import { dbService } from '@/lib/db-service';
import { DoorClosed, UserPlus, Users, Plus, X, ShieldCheck, Check } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [evaluators, setEvaluators] = useState<Evaluator[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state for creating a new room
  const [isAddRoomOpen, setIsAddRoomOpen] = useState(false);
  const [roomNameInput, setRoomNameInput] = useState('');
  const [selectedEvalIds, setSelectedEvalIds] = useState<number[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modal state for managing evaluators on an existing room
  const [assigningRoom, setAssigningRoom] = useState<Room | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedRooms, fetchedEvaluators] = await Promise.all([
        dbService.getRooms(),
        dbService.getEvaluators(),
      ]);
      setRooms(fetchedRooms);
      setEvaluators(fetchedEvaluators);
    } catch (error) {
      toast.error('Failed to load room data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomNameInput.trim()) {
      toast.error('Please enter a valid room name');
      return;
    }
    setIsSubmitting(true);
    try {
      await dbService.createRoom(roomNameInput.trim(), selectedEvalIds);
      toast.success(`Room "${roomNameInput}" created successfully`);
      setIsAddRoomOpen(false);
      setRoomNameInput('');
      setSelectedEvalIds([]);
      loadData();
    } catch (error) {
      toast.error('Failed to create room');
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleEvaluatorAssignment = async (evaluatorId: number) => {
    if (!assigningRoom) return;

    const isAssigned = assigningRoom.evaluators?.some((e) => e.id === evaluatorId);
    try {
      if (isAssigned) {
        await dbService.removeEvaluatorFromRoom(evaluatorId, assigningRoom.id);
        toast.success('Evaluator unassigned');
      } else {
        await dbService.assignEvaluatorToRoom(evaluatorId, assigningRoom.id);
        toast.success('Evaluator assigned');
      }
      // Refresh local room
      const updatedRooms = await dbService.getRooms();
      setRooms(updatedRooms);
      const current = updatedRooms.find((r) => r.id === assigningRoom.id);
      if (current) setAssigningRoom(current);
    } catch (error) {
      toast.error('Failed to update assignment');
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="admin" userName="System Administrator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="admin" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-serif text-ink font-medium tracking-tight">
                Evaluation Venues & Faculty
              </h1>
              <p className="text-xs text-ink-muted">
                Manage room allocations, candidate capacities, and assigned evaluation faculty.
              </p>
            </div>

            <button
              onClick={() => setIsAddRoomOpen(true)}
              className="btn-pill-primary text-xs px-4 py-2.5 flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Room</span>
            </button>
          </div>

          {/* Rooms Grid */}
          {loading ? (
            <div className="p-12 text-center text-xs text-ink-muted">Loading rooms and evaluators...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rooms.map((room) => (
                <div key={room.id} className="editorial-card p-6 flex flex-col justify-between space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-stone-100 flex items-center justify-center text-stone-800">
                          <DoorClosed className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-xl font-serif font-semibold text-ink">
                            {room.room_name}
                          </h3>
                          <span className="text-[11px] text-stone-500 font-medium">
                            Venue ID #{room.id}
                          </span>
                        </div>
                      </div>

                      <div className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200 text-xs font-semibold text-stone-700 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5" />
                        <span>{room.student_count || 0} Students</span>
                      </div>
                    </div>

                    {/* Evaluators list */}
                    <div className="space-y-2 pt-2 border-t border-editorial-hairline">
                      <span className="text-[11px] uppercase font-semibold text-ink-muted tracking-wider block">
                        Assigned Evaluators ({room.evaluators?.length || 0})
                      </span>

                      {room.evaluators && room.evaluators.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {room.evaluators.map((evaluator) => (
                            <div
                              key={evaluator.id}
                              className="px-3 py-1.5 rounded-lg bg-stone-50 border border-stone-200/70 text-xs flex items-center gap-2"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-stone-700" />
                              <div>
                                <span className="font-semibold text-ink block">{evaluator.full_name}</span>
                                <span className="text-[10px] text-stone-500">{evaluator.email}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-stone-400 italic">No evaluator assigned yet.</p>
                      )}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-editorial-hairline flex items-center justify-end">
                    <button
                      onClick={() => setAssigningRoom(room)}
                      className="btn-pill-secondary text-xs px-3.5 py-1.5 flex items-center gap-1.5"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Manage Evaluators</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Room Modal */}
          {isAddRoomOpen && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="editorial-card max-w-md w-full p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <h3 className="text-xl font-serif font-semibold text-ink">
                    Create New Evaluation Room
                  </h3>
                  <button
                    onClick={() => setIsAddRoomOpen(false)}
                    className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleCreateRoom} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      Room Name & Title
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Room D-401 (Machine Learning Lab)"
                      value={roomNameInput}
                      onChange={(e) => setRoomNameInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      Select Evaluators (Optional)
                    </label>
                    <div className="max-h-48 overflow-y-auto space-y-1.5 border border-stone-200 rounded-xl p-2 bg-stone-50/50">
                      {evaluators.map((ev) => {
                        const checked = selectedEvalIds.includes(ev.id);
                        return (
                          <label
                            key={ev.id}
                            className="flex items-center justify-between p-2 rounded-lg hover:bg-white transition-colors cursor-pointer text-xs"
                          >
                            <div>
                              <span className="font-semibold text-ink block">{ev.full_name}</span>
                              <span className="text-[10px] text-stone-500">{ev.email}</span>
                            </div>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedEvalIds((prev) => [...prev, ev.id]);
                                } else {
                                  setSelectedEvalIds((prev) => prev.filter((id) => id !== ev.id));
                                }
                              }}
                              className="rounded border-stone-300 text-stone-900 focus:ring-stone-900"
                            />
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAddRoomOpen(false)}
                      className="btn-pill-secondary text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-pill-primary text-xs disabled:opacity-50"
                    >
                      {isSubmitting ? 'Creating...' : 'Create Room'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Manage Room Evaluators Modal */}
          {assigningRoom && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="editorial-card max-w-md w-full p-6 space-y-6">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <div>
                    <h3 className="text-xl font-serif font-semibold text-ink">
                      Assign Faculty
                    </h3>
                    <p className="text-xs text-stone-500">{assigningRoom.room_name}</p>
                  </div>
                  <button
                    onClick={() => setAssigningRoom(null)}
                    className="p-1 rounded-lg text-stone-400 hover:text-stone-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted block">
                    Toggle Evaluator Access
                  </span>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {evaluators.map((ev) => {
                      const isAssigned = assigningRoom.evaluators?.some((e) => e.id === ev.id);
                      return (
                        <div
                          key={ev.id}
                          onClick={() => toggleEvaluatorAssignment(ev.id)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            isAssigned
                              ? 'bg-stone-900 text-stone-50 border-stone-900'
                              : 'bg-white text-ink border-stone-200 hover:bg-stone-50'
                          }`}
                        >
                          <div>
                            <span className="font-medium text-xs block">{ev.full_name}</span>
                            <span
                              className={`text-[10px] ${
                                isAssigned ? 'text-stone-300' : 'text-stone-500'
                              }`}
                            >
                              {ev.email}
                            </span>
                          </div>
                          {isAssigned && <Check className="w-4 h-4 text-emerald-400" />}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={() => setAssigningRoom(null)}
                    className="btn-pill-primary text-xs"
                  >
                    Done
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
