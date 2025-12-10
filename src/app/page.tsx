import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { lessons } from '@/lib/data';
import LessonCard from '@/components/dashboard/lesson-card';
import DashboardLayout from '@/components/dashboard/dashboard-layout';

export default function DashboardPage() {
  const inProgressLessons = lessons.slice(0, 2);
  const completedLessons = lessons.slice(2, 3);

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">My Lessons</h1>
          <Tabs defaultValue="all">
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="in-progress">In Progress</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <TabsContent value="all">
              <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 xl:grid-cols-4">
                {lessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="in-progress">
              <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 xl:grid-cols-4">
                {inProgressLessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} />
                ))}
              </div>
            </TabsContent>
            <TabsContent value="completed">
              <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3 xl:grid-cols-4">
                {completedLessons.map((lesson) => (
                  <LessonCard key={lesson.id} lesson={lesson} isCompleted />
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </DashboardLayout>
  );
}
