'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  DoorClosed,
  Sliders,
  Award,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  role: 'admin' | 'evaluator';
}

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const adminLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Students', href: '/admin/students', icon: Users },
    { name: 'Rooms & Evaluators', href: '/admin/rooms', icon: DoorClosed },
    { name: 'Rubrics', href: '/admin/rubrics', icon: Sliders },
    { name: 'Evaluation Results', href: '/admin/results', icon: Award },
  ];

  const evaluatorLinks = [
    { name: 'Assigned Rooms', href: '/evaluator/dashboard', icon: DoorClosed },
  ];

  const links = role === 'admin' ? adminLinks : evaluatorLinks;

  return (
    <aside className="w-full md:w-64 bg-surface border-r border-editorial-hairline p-4 md:min-h-[calc(100vh-65px)] flex flex-col justify-between">
      <div className="space-y-6">
        <div className="px-3 pt-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-ink-muted">
            {role === 'admin' ? 'Administration Portal' : 'Evaluator Portal'}
          </span>
        </div>

        <nav className="space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition-all font-medium ${
                  isActive
                    ? 'bg-stone-900 text-stone-50 shadow-minimal'
                    : 'text-ink-muted hover:text-ink hover:bg-stone-100/80'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-stone-50' : 'text-stone-500'}`} />
                  <span>{link.name}</span>
                </div>
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-stone-400" />}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-3 mt-8 rounded-xl bg-stone-50 border border-stone-200/60 text-xs text-stone-500">
        <p className="font-semibold text-stone-700 mb-1">Need assistance?</p>
        <p className="text-[11px] leading-relaxed">
          Dynamic rubrics and score calculations are updated in real-time.
        </p>
      </div>
    </aside>
  );
}
