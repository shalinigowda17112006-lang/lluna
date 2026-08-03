import type { Metadata } from 'next';
import './globals.css';
import { AtmosphericBgOrbs } from '@/components/bg-orbs';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'EvalTrack | College Evaluation Management Platform',
  description: 'Minimal, editorial internal evaluation management platform for academic evaluation rooms, evaluators, rubrics, and marks.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-canvas text-ink antialiased min-h-screen relative flex flex-col">
        <AtmosphericBgOrbs />
        {children}
        <Toaster position="top-right" toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#18181B',
            border: '1px solid #E4E4E7',
            borderRadius: '0.75rem',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
            fontFamily: 'var(--font-sans)',
          }
        }} />
      </body>
    </html>
  );
}
