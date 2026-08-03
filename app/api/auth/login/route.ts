import { NextResponse } from 'next/server';
import { createAdminSession, createEvaluatorSession } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, username, password, email } = body;

    if (type === 'admin') {
      const result = await createAdminSession(username, password);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, redirect: '/admin/dashboard' });
    }

    if (type === 'evaluator') {
      const result = await createEvaluatorSession(email);
      if (!result.success) {
        return NextResponse.json({ error: result.error }, { status: 400 });
      }
      return NextResponse.json({ success: true, redirect: '/evaluator/dashboard' });
    }

    return NextResponse.json({ error: 'Invalid login request type' }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: 'Authentication failed' }, { status: 500 });
  }
}
