
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookCopy } from 'lucide-react';

export default function HomePage() {
  const { user, classes, subjects } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  if (!user) {
    return null; // Or a loading spinner
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">Welcome to IngeniLearn</h1>
          <p className="text-muted-foreground">Select a class to view its subjects and lessons.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((cls) => {
            const classSubjects = subjects.filter((s) => s.classId === cls.id);
            return (
              <Link href={`/class/${cls.id}`} key={cls.id}>
                <Card className="h-full transition-all hover:shadow-lg hover:border-primary">
                  <CardHeader>
                    <CardTitle>{cls.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {classSubjects.length > 0 ? (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground">Subjects</h4>
                        <ul className="space-y-2">
                          {classSubjects.slice(0, 3).map((sub) => (
                             <li key={sub.id} className="flex items-center gap-2">
                              <BookCopy className="h-4 w-4 text-primary" />
                              <span className="font-medium">{sub.name}</span>
                            </li>
                          ))}
                           {classSubjects.length > 3 && (
                            <li className="text-sm text-muted-foreground">+ {classSubjects.length - 3} more...</li>
                          )}
                        </ul>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No subjects have been added to this class yet.</p>
                    )}
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        {classes.length === 0 && (
             <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>No classes found.</p>
                {user.role === 'admin' && <p>Go to Class Management to add the first class.</p>}
            </div>
        )}
      </main>
    </DashboardLayout>
  );
}
