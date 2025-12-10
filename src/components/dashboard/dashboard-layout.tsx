'use client';
import type React from 'react';
import Sidebar from './sidebar';
import Header from './header';
import { useUser } from '@/contexts/user-context';
import { useRouter } from 'next/navigation';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useUser();
  const router = useRouter();

  if (!user) {
    // This can happen on initial load or if context is lost.
    // Redirecting from here is a fallback.
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
    return null;
  }

  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <Sidebar />
      <div className="flex flex-col">
        <Header />
        {children}
      </div>
    </div>
  );
}
