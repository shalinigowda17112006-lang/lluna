export interface Evaluator {
  id: number;
  full_name: string;
  email: string;
  designation: string | null;
  active: boolean;
}

export interface Room {
  id: number;
  room_name: string;
  student_count?: number;
  evaluators?: Evaluator[];
}

export interface EvaluatorRoom {
  id: number;
  evaluator_id: number;
  room_id: number;
}

export interface Student {
  id: number;
  usn: string;
  student_name: string;
  room_id: number | null;
  attendance: boolean;
  created_at: string;
  room_name?: string;
}

export interface Rubric {
  id: number;
  title: string;
  max_marks: number;
  display_order: number;
  active: boolean;
}

export interface StudentMark {
  id: number;
  student_id: number;
  rubric_id: number;
  evaluator_id: number;
  marks: number;
}

export interface EvaluationComment {
  id: number;
  student_id: number;
  evaluator_id: number;
  comment: string;
  created_at: string;
}

export interface AuthSession {
  role: 'admin' | 'evaluator';
  userId?: number;
  email?: string;
  fullName?: string;
  username?: string;
}

export interface StudentResult {
  student: Student;
  marks: Record<number, number>; // rubric_id -> marks
  totalMarks: number;
  maxPossibleMarks: number;
  evaluatorName?: string;
  comment?: string;
}
