'use client';

import { useEffect, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { generateRevisionTips } from '@/ai/flows/adaptive-revision-tips';
import type { LessonResult } from '@/lib/types';

type RevisionTipsProps = {
  result: LessonResult;
};

export default function RevisionTips({ result }: RevisionTipsProps) {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTips() {
      try {
        setLoading(true);
        setError(null);
        const output = await generateRevisionTips({ lessonResult: result });
        setTips(output.revisionTips);
      } catch (e) {
        console.error('Failed to generate revision tips:', e);
        setError('Could not load revision tips. Please try again later.');
      } finally {
        setLoading(false);
      }
    }
    fetchTips();
  }, [result]);

  return (
    <Card id="revision-tips">
      <CardHeader>
        <CardTitle>Adaptive Revision Tips</CardTitle>
        <CardDescription>
          Based on your performance, here are some areas to focus on.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-5 w-full" />
          </div>
        ) : error ? (
          <p className="text-sm text-destructive">{error}</p>
        ) : (
          <ul className="space-y-3">
            {tips.map((tip, index) => (
              <li key={index} className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 flex-shrink-0 text-primary mt-0.5" />
                <span className="text-sm">{tip}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
