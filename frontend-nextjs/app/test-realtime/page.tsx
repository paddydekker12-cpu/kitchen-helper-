'use client';

import Header from '@/components/Header';
import { RealtimeDemo } from '@/components/RealtimeDemo';

export default function TestRealtimePage() {
  return (
    <div className="min-h-screen">
      <Header currentPage="pantry" />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight text-white mb-2">
            Realtime Testing
          </h1>
          <p className="text-xl text-dark-300">
            Test Supabase realtime channels and multi-tab synchronization
          </p>
        </div>

        <RealtimeDemo />
      </main>
    </div>
  );
}
