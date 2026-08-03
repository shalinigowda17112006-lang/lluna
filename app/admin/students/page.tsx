'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Navbar } from '@/components/navbar';
import { Sidebar } from '@/components/sidebar';
import { Student, Room } from '@/types/database';
import { dbService } from '@/lib/db-service';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from '@tanstack/react-table';
import {
  Search,
  Plus,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  UserPlus,
  X,
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState('');
  const [sorting, setSorting] = useState<SortingState>([]);
  
  // Modal state for adding a student
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newUsn, setNewUsn] = useState('');
  const [newName, setNewName] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState<number>(101);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [fetchedStudents, fetchedRooms] = await Promise.all([
        dbService.getStudents(),
        dbService.getRooms(),
      ]);
      setStudents(fetchedStudents);
      setRooms(fetchedRooms);
      if (fetchedRooms.length > 0) {
        setSelectedRoomId(fetchedRooms[0].id);
      }
    } catch (error) {
      toast.error('Failed to load students data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleAttendance = async (studentId: number, currentStatus: boolean) => {
    try {
      // Optimistic update
      setStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, attendance: !currentStatus } : s))
      );
      await dbService.updateStudentAttendance(studentId, !currentStatus);
      toast.success('Attendance updated successfully');
    } catch (error) {
      toast.error('Failed to update attendance');
      loadData();
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsn.trim() || !newName.trim()) {
      toast.error('Please enter valid USN and Student Name');
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await dbService.createStudent(newUsn.trim(), newName.trim(), selectedRoomId);
      toast.success(`Student ${created.student_name} added successfully`);
      setIsAddModalOpen(false);
      setNewUsn('');
      setNewName('');
      loadData();
    } catch (err) {
      toast.error('Failed to add student');
    } finally {
      setIsSubmitting(false);
    }
  };

  const columns = useMemo<ColumnDef<Student>[]>(
    () => [
      {
        accessorKey: 'usn',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-ink font-semibold uppercase text-[11px] tracking-wider"
          >
            <span>USN</span>
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => (
          <span className="font-mono font-medium text-xs text-stone-800 bg-stone-100 px-2 py-1 rounded">
            {info.getValue<string>()}
          </span>
        ),
      },
      {
        accessorKey: 'student_name',
        header: ({ column }) => (
          <button
            onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
            className="flex items-center gap-1 hover:text-ink font-semibold uppercase text-[11px] tracking-wider"
          >
            <span>Student Name</span>
            <ArrowUpDown className="w-3 h-3" />
          </button>
        ),
        cell: (info) => (
          <span className="font-semibold text-ink text-sm">{info.getValue<string>()}</span>
        ),
      },
      {
        accessorKey: 'room_name',
        header: 'Assigned Venue',
        cell: (info) => (
          <span className="text-xs text-stone-600 font-medium">
            {info.getValue<string>() || 'Unassigned'}
          </span>
        ),
      },
      {
        accessorKey: 'attendance',
        header: 'Attendance Status',
        cell: ({ row }) => {
          const isPresent = row.original.attendance;
          return (
            <button
              onClick={() => toggleAttendance(row.original.id, isPresent)}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition-all ${
                isPresent
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-stone-100 text-stone-600 border-stone-200 hover:bg-stone-200'
              }`}
            >
              {isPresent ? (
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
            </button>
          );
        },
      },
    ],
    []
  );

  const table = useReactTable({
    data: students,
    columns,
    state: {
      globalFilter,
      sorting,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: {
      pagination: {
        pageSize: 8,
      },
    },
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar role="admin" userName="System Administrator" />

      <div className="flex-1 flex flex-col md:flex-row max-w-7xl w-full mx-auto">
        <Sidebar role="admin" />

        <main className="flex-1 p-6 sm:p-10 space-y-8">
          {/* Header & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-3xl sm:text-4xl font-serif text-ink font-medium tracking-tight">
                Student Roster
              </h1>
              <p className="text-xs text-ink-muted">
                Manage candidate USNs, room assignments, and attendance statuses.
              </p>
            </div>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-pill-primary text-xs px-4 py-2.5 flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <UserPlus className="w-4 h-4" />
              <span>Add New Student</span>
            </button>
          </div>

          {/* Search Bar & Stats bar */}
          <div className="editorial-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
              <input
                type="text"
                placeholder="Search by USN or name..."
                value={globalFilter ?? ''}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/10 focus:border-stone-900 bg-stone-50/50"
              />
            </div>

            <div className="flex items-center gap-4 text-xs text-stone-600 font-medium self-end sm:self-auto">
              <span>Total: <strong className="text-ink">{students.length}</strong></span>
              <span className="h-3 w-[1px] bg-stone-200" />
              <span>Present: <strong className="text-emerald-700">{students.filter(s => s.attendance).length}</strong></span>
            </div>
          </div>

          {/* Data Table */}
          <div className="editorial-card overflow-hidden">
            {loading ? (
              <div className="p-12 text-center text-xs text-ink-muted">Loading student directory...</div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-stone-50/80 border-b border-editorial-hairline text-ink-muted uppercase">
                      {table.getHeaderGroups().map((headerGroup) => (
                        <tr key={headerGroup.id}>
                          {headerGroup.headers.map((header) => (
                            <th key={header.id} className="px-6 py-3.5 font-semibold">
                              {flexRender(header.column.columnDef.header, header.getContext())}
                            </th>
                          ))}
                        </tr>
                      ))}
                    </thead>
                    <tbody className="divide-y divide-editorial-hairline">
                      {table.getRowModel().rows.length === 0 ? (
                        <tr>
                          <td colSpan={columns.length} className="px-6 py-12 text-center text-ink-muted">
                            No matching student records found.
                          </td>
                        </tr>
                      ) : (
                        table.getRowModel().rows.map((row) => (
                          <tr key={row.id} className="hover:bg-stone-50/60 transition-colors">
                            {row.getVisibleCells().map((cell) => (
                              <td key={cell.id} className="px-6 py-4">
                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                              </td>
                            ))}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div className="p-4 border-t border-editorial-hairline flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-muted">
                  <div>
                    Page <strong className="text-ink">{table.getState().pagination.pageIndex + 1}</strong> of{' '}
                    <strong className="text-ink">{table.getPageCount() || 1}</strong>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => table.previousPage()}
                      disabled={!table.getCanPreviousPage()}
                      className="btn-pill-secondary px-3 py-1.5 flex items-center gap-1 text-xs disabled:opacity-40"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </button>
                    <button
                      onClick={() => table.nextPage()}
                      disabled={!table.getCanNextPage()}
                      className="btn-pill-secondary px-3 py-1.5 flex items-center gap-1 text-xs disabled:opacity-40"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Add Student Modal Dialog */}
          {isAddModalOpen && (
            <div className="fixed inset-0 z-50 bg-stone-900/40 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="editorial-card max-w-md w-full p-6 space-y-6 animate-scaleIn">
                <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                  <h3 className="text-xl font-serif font-semibold text-ink">
                    Add New Candidate
                  </h3>
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="p-1 rounded-lg text-stone-400 hover:text-stone-700 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddStudent} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      University Seat Number (USN)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1RV21CS099"
                      value={newUsn}
                      onChange={(e) => setNewUsn(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      Student Full Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rohan Verma"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase text-ink-muted">
                      Assign Evaluation Room
                    </label>
                    <select
                      value={selectedRoomId}
                      onChange={(e) => setSelectedRoomId(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs focus:ring-2 focus:ring-stone-900/10 focus:outline-none bg-white"
                    >
                      {rooms.map((room) => (
                        <option key={room.id} value={room.id}>
                          {room.room_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="pt-4 flex items-center justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsAddModalOpen(false)}
                      className="btn-pill-secondary text-xs"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="btn-pill-primary text-xs disabled:opacity-50"
                    >
                      {isSubmitting ? 'Saving...' : 'Add Student'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
