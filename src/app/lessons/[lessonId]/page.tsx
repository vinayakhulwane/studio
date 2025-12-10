import { notFound } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { lessons } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

type LessonPageProps = {
  params: {
    lessonId: string;
  };
};

export default function LessonPage({ params }: LessonPageProps) {
  const lesson = lessons.find((l) => l.id === params.lessonId);

  if (!lesson) {
    notFound();
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">
            {lesson.title}
          </h1>
          <p className="text-muted-foreground">Topic: {lesson.topic}</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Lesson Content</CardTitle>
          </CardHeader>
          <CardContent>
            <p>This is where the interactive lesson steps will go.</p>
            {/* Interactive lesson components will be built here */}
          </CardContent>
        </Card>
      </main>
    </DashboardLayout>
  );
}
