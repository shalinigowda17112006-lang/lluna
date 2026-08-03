import { NextResponse } from 'next/server';
import { dbService } from '@/lib/db-service';

export async function GET() {
  try {
    const results = await dbService.getAllStudentResults();
    const rubrics = await dbService.getActiveRubrics();

    // Generate CSV Header
    const headers = [
      'USN',
      'Student Name',
      'Room',
      'Attendance',
      ...rubrics.map((r) => `"${r.title} (Max ${r.max_marks})"`),
      'Total Marks',
      'Max Possible Marks',
    ];

    const rows = results.map((res) => {
      const rubricScores = rubrics.map((r) => res.marks[r.id] ?? 0);
      return [
        `"${res.student.usn}"`,
        `"${res.student.student_name}"`,
        `"${res.student.room_name || 'N/A'}"`,
        res.student.attendance ? 'Present' : 'Absent',
        ...rubricScores,
        res.totalMarks,
        res.maxPossibleMarks,
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');

    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="EvalTrack_Results_${new Date().toISOString().split('T')[0]}.csv"`,
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to generate CSV export' }, { status: 500 });
  }
}
