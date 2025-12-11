
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  BookCheck,
  CheckCircle,
  Clock,
  Download,
  Target,
  XCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { lessonResults, lessons as allLessons } from '@/lib/data';
import SummaryStats from '@/components/dashboard/summary-stats';
import RevisionTips from '@/components/dashboard/revision-tips';
import DashboardLayout from '@/components/dashboard/dashboard-layout';

type LessonSummaryPageProps = {
  params: {
    lessonId: string;
  };
};

export default function LessonSummaryPage({ params }: LessonSummaryPageProps) {
  const lesson = allLessons.find((l) => l.id === params.lessonId);
  const result = lessonResults.find((r) => r.lessonId === params.lessonId);

  if (!lesson || !result) {
    notFound();
  }

  const accuracy = result.score * 100;
  const correctSteps = result.perStepDetails.filter((s) => s.correct).length;
  const totalSteps = result.perStepDetails.length;

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 sm:p-6 md:gap-8">
        <div>
          <Link href="/lessons" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to Lessons
          </Link>
        </div>
        <div className="mx-auto grid w-full max-w-6xl gap-2">
          <h1 className="font-headline text-3xl font-semibold">{lesson.title}</h1>
          <p className="text-muted-foreground">Lesson Summary & Analysis</p>
        </div>

        <div className="mx-auto grid w-full max-w-6xl items-start gap-6 md:grid-cols-[180px_1fr] lg:grid-cols-[250px_1fr]">
          <nav className="grid gap-4 text-sm text-muted-foreground">
            <h2 className="font-semibold text-foreground">Analytics</h2>
            <Link href="#overview" className="font-semibold text-primary">Overview</Link>
            <Link href="#revision-tips">Revision Tips</Link>
          </nav>
          <div className="grid gap-6">
            <Card id="overview">
              <CardHeader>
                <CardTitle>Performance Overview</CardTitle>
                <CardDescription>
                  Here is a summary of your performance in this lesson.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Score</CardTitle>
                      <BookCheck className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{correctSteps}/{totalSteps}</div>
                      <p className="text-xs text-muted-foreground">
                        You answered {correctSteps} out of {totalSteps} steps correctly.
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
                      <Target className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{accuracy.toFixed(0)}%</div>
                      <p className="text-xs text-muted-foreground">
                        {accuracy > 80 ? 'Excellent work!' : 'Keep practicing!'}
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Time Taken</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {Math.floor(result.totalTime / 60)}m {result.totalTime % 60}s
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Total time spent on the lesson.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <SummaryStats result={result} />

            <RevisionTips result={result} />

            <div className="flex justify-end gap-2">
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Download Summary
              </Button>
            </div>
          </div>
        </div>
      </main>
    </DashboardLayout>
  );
}
