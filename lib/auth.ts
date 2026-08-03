import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { AuthSession } from '@/types/database';
import { dbService } from './db-service';

const SESSION_COOKIE_NAME = 'evaltrack_session';
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'evaltrack_super_secret_jwt_key_2026_college_eval'
);

export async function encryptSession(payload: AuthSession): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(JWT_SECRET);
}

export async function decryptSession(token: string): Promise<AuthSession | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET, {
      algorithms: ['HS256'],
    });
    return payload as unknown as AuthSession;
  } catch (error) {
    return null;
  }
}

export async function getSession(): Promise<AuthSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return await decryptSession(token);
}

export async function createAdminSession(username: string, pass: string): Promise<{ success: boolean; error?: string }> {
  const envAdminUser = process.env.ADMIN_USERNAME || 'admin';
  const envAdminPass = process.env.ADMIN_PASSWORD || 'admin123';

  if (username.trim() !== envAdminUser || pass.trim() !== envAdminPass) {
    return { success: false, error: 'Invalid admin username or password credentials.' };
  }

  const sessionPayload: AuthSession = {
    role: 'admin',
    username: envAdminUser,
  };

  const token = await encryptSession(sessionPayload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return { success: true };
}

export async function createEvaluatorSession(email: string): Promise<{ success: boolean; error?: string }> {
  if (!email || !email.includes('@')) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const evaluator = await dbService.getEvaluatorByEmail(email);

  if (!evaluator) {
    return { success: false, error: 'No active evaluator account found with this email address.' };
  }

  const sessionPayload: AuthSession = {
    role: 'evaluator',
    userId: evaluator.id,
    email: evaluator.email,
    fullName: evaluator.full_name,
  };

  const token = await encryptSession(sessionPayload);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24, // 24 hours
  });

  return { success: true };
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
