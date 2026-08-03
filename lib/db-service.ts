import { supabase } from './supabase';
import { Evaluator, Room, Student, Rubric, StudentMark, EvaluationComment, StudentResult } from '@/types/database';

// Realistic initial dataset for fallback/demo state
let initialEvaluators: Evaluator[] = [
  { id: 1, full_name: 'Dr. Aris Thorne', email: 'evaluator1@college.edu', designation: 'Professor & Head', active: true },
  { id: 2, full_name: 'Prof. Elena Rostova', email: 'evaluator2@college.edu', designation: 'Associate Professor', active: true },
  { id: 3, full_name: 'Dr. Marcus Vance', email: 'evaluator3@college.edu', designation: 'Assistant Professor', active: true },
  { id: 4, full_name: 'Prof. Sarah Jenkins', email: 'evaluator4@college.edu', designation: 'Senior Lecturer', active: false },
];

let initialRooms: Room[] = [
  { id: 101, room_name: 'Room A-101 (Software Systems)' },
  { id: 102, room_name: 'Room B-204 (AI & Data Science)' },
  { id: 103, room_name: 'Room C-302 (Networks & Security)' },
  { id: 104, room_name: 'Auditorium Main (Capstone Projects)' },
];

let initialEvaluatorRooms = [
  { id: 1, evaluator_id: 1, room_id: 101 },
  { id: 2, evaluator_id: 2, room_id: 101 },
  { id: 3, evaluator_id: 2, room_id: 102 },
  { id: 4, evaluator_id: 3, room_id: 103 },
];

let initialRubrics: Rubric[] = [
  { id: 1, title: 'Presentation & Delivery', max_marks: 20, display_order: 1, active: true },
  { id: 2, title: 'Technical Architecture & Execution', max_marks: 30, display_order: 2, active: true },
  { id: 3, title: 'Innovation & Problem Solving', max_marks: 25, display_order: 3, active: true },
  { id: 4, title: 'Q&A & Defense', max_marks: 25, display_order: 4, active: true },
];

let initialStudents: Student[] = [
  { id: 1, usn: '1RV21CS001', student_name: 'Aarav Sharma', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 2, usn: '1RV21CS002', student_name: 'Ananya Verma', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 3, usn: '1RV21CS003', student_name: 'Bhavya Patel', room_id: 101, attendance: false, created_at: new Date().toISOString() },
  { id: 4, usn: '1RV21CS004', student_name: 'Chirag Rao', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 5, usn: '1RV21CS005', student_name: 'Divya Nair', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 6, usn: '1RV21CS006', student_name: 'Eshan Gupta', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 7, usn: '1RV21CS007', student_name: 'Farhan Khan', room_id: 101, attendance: false, created_at: new Date().toISOString() },
  { id: 8, usn: '1RV21CS008', student_name: 'Gauri Joshi', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 9, usn: '1RV21CS009', student_name: 'Harsh Vardhan', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  { id: 10, usn: '1RV21CS010', student_name: 'Isha Reddy', room_id: 101, attendance: true, created_at: new Date().toISOString() },
  
  { id: 11, usn: '1RV21AI001', student_name: 'Karan Malhotra', room_id: 102, attendance: true, created_at: new Date().toISOString() },
  { id: 12, usn: '1RV21AI002', student_name: 'Kavya Singh', room_id: 102, attendance: true, created_at: new Date().toISOString() },
  { id: 13, usn: '1RV21AI003', student_name: 'Madhav Deshmukh', room_id: 102, attendance: true, created_at: new Date().toISOString() },
  { id: 14, usn: '1RV21AI004', student_name: 'Nisha Bhat', room_id: 102, attendance: true, created_at: new Date().toISOString() },
  { id: 15, usn: '1RV21AI005', student_name: 'Omkar Kulkarni', room_id: 102, attendance: false, created_at: new Date().toISOString() },

  { id: 16, usn: '1RV21IS001', student_name: 'Pranav Menon', room_id: 103, attendance: true, created_at: new Date().toISOString() },
  { id: 17, usn: '1RV21IS002', student_name: 'Riya Sen', room_id: 103, attendance: true, created_at: new Date().toISOString() },
  { id: 18, usn: '1RV21IS003', student_name: 'Siddharth Roy', room_id: 103, attendance: true, created_at: new Date().toISOString() },
];

let initialMarks: StudentMark[] = [
  { id: 1, student_id: 1, rubric_id: 1, evaluator_id: 1, marks: 18 },
  { id: 2, student_id: 1, rubric_id: 2, evaluator_id: 1, marks: 27 },
  { id: 3, student_id: 1, rubric_id: 3, evaluator_id: 1, marks: 22 },
  { id: 4, student_id: 1, rubric_id: 4, evaluator_id: 1, marks: 24 },
  { id: 5, student_id: 2, rubric_id: 1, evaluator_id: 1, marks: 19 },
  { id: 6, student_id: 2, rubric_id: 2, evaluator_id: 1, marks: 28 },
];

let initialComments: EvaluationComment[] = [
  { id: 1, student_id: 1, evaluator_id: 1, comment: 'Exceptional slide deck and thorough defense of microservice deployment.', created_at: new Date().toISOString() },
  { id: 2, student_id: 2, evaluator_id: 1, comment: 'Impressive code organization. Answered all technical queries accurately.', created_at: new Date().toISOString() },
];

function isSupabaseConfigured(): boolean {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL !== undefined &&
    !process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')
  );
}

export const dbService = {
  // Evaluators
  async getEvaluators(): Promise<Evaluator[]> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.from('evaluators').select('*').order('id');
      if (!error && data) return data;
    }
    return [...initialEvaluators];
  },

  async getEvaluatorByEmail(email: string): Promise<Evaluator | null> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase
        .from('evaluators')
        .select('*')
        .eq('email', email.trim().toLowerCase())
        .eq('active', true)
        .maybeSingle();
      if (!error && data) return data;
    }
    const found = initialEvaluators.find(
      (e) => e.email.toLowerCase() === email.trim().toLowerCase() && e.active
    );
    return found || null;
  },

  async createEvaluator(evaluator: Omit<Evaluator, 'id'>): Promise<Evaluator> {
    if (isSupabaseConfigured()) {
      const { data, error } = await supabase.from('evaluators').insert(evaluator).select().single();
      if (!error && data) return data;
    }
    const newEval: Evaluator = { id: Date.now(), ...evaluator };
    initialEvaluators.push(newEval);
    return newEval;
  },

  // Rooms
  async getRooms(): Promise<Room[]> {
    let roomsData: Room[] = [];
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('rooms').select('*').order('id');
      if (data) roomsData = data;
    } else {
      roomsData = [...initialRooms];
    }

    const evaluators = await this.getEvaluators();
    const students = await this.getStudents();

    // Attach student count and assigned evaluators
    return roomsData.map((room) => {
      let assignedEvalIds: number[] = [];
      if (isSupabaseConfigured()) {
        // Will be populated if Supabase table queried, else fallback
      }
      assignedEvalIds = initialEvaluatorRooms
        .filter((er) => er.room_id === room.id)
        .map((er) => er.evaluator_id);

      const assignedEvals = evaluators.filter((e) => assignedEvalIds.includes(e.id));
      const studentCount = students.filter((s) => s.room_id === room.id).length;

      return {
        ...room,
        student_count: studentCount,
        evaluators: assignedEvals,
      };
    });
  },

  async createRoom(roomName: string, evaluatorIds: number[] = []): Promise<Room> {
    let createdRoom: Room;
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('rooms').insert({ room_name: roomName }).select().single();
      createdRoom = data || { id: Date.now(), room_name: roomName };
    } else {
      createdRoom = { id: Date.now(), room_name: roomName };
      initialRooms.push(createdRoom);
    }

    // Assign evaluators
    for (const evalId of evaluatorIds) {
      await this.assignEvaluatorToRoom(evalId, createdRoom.id);
    }
    return createdRoom;
  },

  async assignEvaluatorToRoom(evaluatorId: number, roomId: number): Promise<void> {
    if (isSupabaseConfigured()) {
      await supabase.from('evaluator_rooms').insert({ evaluator_id: evaluatorId, room_id: roomId });
    }
    if (!initialEvaluatorRooms.some((er) => er.evaluator_id === evaluatorId && er.room_id === roomId)) {
      initialEvaluatorRooms.push({ id: Date.now(), evaluator_id: evaluatorId, room_id: roomId });
    }
  },

  async removeEvaluatorFromRoom(evaluatorId: number, roomId: number): Promise<void> {
    if (isSupabaseConfigured()) {
      await supabase
        .from('evaluator_rooms')
        .delete()
        .eq('evaluator_id', evaluatorId)
        .eq('room_id', roomId);
    }
    initialEvaluatorRooms = initialEvaluatorRooms.filter(
      (er) => !(er.evaluator_id === evaluatorId && er.room_id === roomId)
    );
  },

  async getAssignedRoomsForEvaluator(evaluatorId: number): Promise<Room[]> {
    const allRooms = await this.getRooms();
    const assignedRoomIds = initialEvaluatorRooms
      .filter((er) => er.evaluator_id === evaluatorId)
      .map((er) => er.room_id);
    return allRooms.filter((room) => assignedRoomIds.includes(room.id));
  },

  // Students
  async getStudents(): Promise<Student[]> {
    let studentsData: Student[] = [];
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('students').select('*').order('id');
      if (data) studentsData = data;
    } else {
      studentsData = [...initialStudents];
    }

    const rooms = await this.getRooms();
    return studentsData.map((s) => ({
      ...s,
      room_name: rooms.find((r) => r.id === s.room_id)?.room_name || 'Unassigned',
    }));
  },

  async getStudentsByRoom(roomId: number): Promise<Student[]> {
    const students = await this.getStudents();
    return students.filter((s) => s.room_id === roomId);
  },

  async getStudentById(studentId: number): Promise<Student | null> {
    const students = await this.getStudents();
    return students.find((s) => s.id === studentId) || null;
  },

  async updateStudentAttendance(studentId: number, attendance: boolean): Promise<Student> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('students')
        .update({ attendance })
        .eq('id', studentId)
        .select()
        .single();
      if (data) return data;
    }
    const idx = initialStudents.findIndex((s) => s.id === studentId);
    if (idx !== -1) {
      initialStudents[idx].attendance = attendance;
      return initialStudents[idx];
    }
    throw new Error('Student not found');
  },

  async createStudent(usn: string, student_name: string, room_id: number): Promise<Student> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('students')
        .insert({ usn, student_name, room_id, attendance: false })
        .select()
        .single();
      if (data) return data;
    }
    const newStudent: Student = {
      id: Date.now(),
      usn,
      student_name,
      room_id,
      attendance: false,
      created_at: new Date().toISOString(),
    };
    initialStudents.push(newStudent);
    return newStudent;
  },

  // Rubrics
  async getRubrics(): Promise<Rubric[]> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase.from('rubrics').select('*').order('display_order');
      if (data) return data;
    }
    return [...initialRubrics].sort((a, b) => a.display_order - b.display_order);
  },

  async getActiveRubrics(): Promise<Rubric[]> {
    const rubrics = await this.getRubrics();
    return rubrics.filter((r) => r.active);
  },

  async createRubric(title: string, max_marks: number, display_order?: number): Promise<Rubric> {
    const order = display_order ?? (initialRubrics.length + 1);
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('rubrics')
        .insert({ title, max_marks, display_order: order, active: true })
        .select()
        .single();
      if (data) return data;
    }
    const newRubric: Rubric = { id: Date.now(), title, max_marks, display_order: order, active: true };
    initialRubrics.push(newRubric);
    return newRubric;
  },

  async updateRubric(id: number, updates: Partial<Rubric>): Promise<Rubric> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('rubrics')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (data) return data;
    }
    const idx = initialRubrics.findIndex((r) => r.id === id);
    if (idx !== -1) {
      initialRubrics[idx] = { ...initialRubrics[idx], ...updates };
      return initialRubrics[idx];
    }
    throw new Error('Rubric not found');
  },

  async deleteRubric(id: number): Promise<void> {
    if (isSupabaseConfigured()) {
      await supabase.from('rubrics').delete().eq('id', id);
    }
    initialRubrics = initialRubrics.filter((r) => r.id !== id);
  },

  // Marks & Comments
  async getStudentMarks(studentId: number, evaluatorId?: number): Promise<StudentMark[]> {
    if (isSupabaseConfigured()) {
      let query = supabase.from('student_marks').select('*').eq('student_id', studentId);
      if (evaluatorId) query = query.eq('evaluator_id', evaluatorId);
      const { data } = await query;
      if (data) return data;
    }
    return initialMarks.filter(
      (m) => m.student_id === studentId && (!evaluatorId || m.evaluator_id === evaluatorId)
    );
  },

  async getStudentComment(studentId: number, evaluatorId: number): Promise<EvaluationComment | null> {
    if (isSupabaseConfigured()) {
      const { data } = await supabase
        .from('evaluation_comments')
        .select('*')
        .eq('student_id', studentId)
        .eq('evaluator_id', evaluatorId)
        .maybeSingle();
      if (data) return data;
    }
    return (
      initialComments.find(
        (c) => c.student_id === studentId && c.evaluator_id === evaluatorId
      ) || null
    );
  },

  async saveEvaluation(
    studentId: number,
    evaluatorId: number,
    marksMap: Record<number, number>, // rubric_id -> marks
    commentText?: string
  ): Promise<void> {
    if (isSupabaseConfigured()) {
      for (const [rubricIdStr, markValue] of Object.entries(marksMap)) {
        const rubric_id = Number(rubricIdStr);
        await supabase.from('student_marks').upsert(
          {
            student_id: studentId,
            evaluator_id: evaluatorId,
            rubric_id,
            marks: markValue,
          },
          { onConflict: 'student_id,rubric_id,evaluator_id' }
        );
      }

      if (commentText !== undefined) {
        await supabase.from('evaluation_comments').upsert(
          {
            student_id: studentId,
            evaluator_id: evaluatorId,
            comment: commentText,
          },
          { onConflict: 'student_id,evaluator_id' }
        );
      }
    }

    // Save into local memory state
    for (const [rubricIdStr, markValue] of Object.entries(marksMap)) {
      const rubricId = Number(rubricIdStr);
      const existingIdx = initialMarks.findIndex(
        (m) =>
          m.student_id === studentId &&
          m.evaluator_id === evaluatorId &&
          m.rubric_id === rubricId
      );
      if (existingIdx !== -1) {
        initialMarks[existingIdx].marks = markValue;
      } else {
        initialMarks.push({
          id: Date.now() + Math.random(),
          student_id: studentId,
          evaluator_id: evaluatorId,
          rubric_id: rubricId,
          marks: markValue,
        });
      }
    }

    if (commentText !== undefined) {
      const existingCommentIdx = initialComments.findIndex(
        (c) => c.student_id === studentId && c.evaluator_id === evaluatorId
      );
      if (existingCommentIdx !== -1) {
        initialComments[existingCommentIdx].comment = commentText;
      } else {
        initialComments.push({
          id: Date.now(),
          student_id: studentId,
          evaluator_id: evaluatorId,
          comment: commentText,
          created_at: new Date().toISOString(),
        });
      }
    }
  },

  // Results calculation for Admin
  async getAllStudentResults(): Promise<StudentResult[]> {
    const students = await this.getStudents();
    const rubrics = await this.getActiveRubrics();
    const maxPossibleMarks = rubrics.reduce((sum, r) => sum + r.max_marks, 0);

    const results: StudentResult[] = [];

    for (const student of students) {
      const marks = await this.getStudentMarks(student.id);
      const marksMap: Record<number, number> = {};
      let totalMarks = 0;

      for (const m of marks) {
        marksMap[m.rubric_id] = m.marks;
        totalMarks += m.marks;
      }

      results.push({
        student,
        marks: marksMap,
        totalMarks,
        maxPossibleMarks,
      });
    }

    return results;
  },

  // Stats calculation for Admin Dashboard
  async getDashboardStats() {
    const students = await this.getStudents();
    const rooms = await this.getRooms();
    const evaluators = await this.getEvaluators();

    const presentStudents = students.filter((s) => s.attendance).length;
    const avgAttendance = students.length > 0 ? (presentStudents / students.length) * 100 : 0;

    return {
      totalStudents: students.length,
      totalRooms: rooms.length,
      totalEvaluators: evaluators.length,
      averageAttendance: Math.round(avgAttendance),
    };
  },
};
