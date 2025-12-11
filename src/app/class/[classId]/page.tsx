
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bookmark } from 'lucide-react';
import type { Class, Subject, Unit } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';

export default function ClassDetailsPage() {
  const { classes, subjects, units } = useUser();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { classId } = params;

  const [currentClass, setCurrentClass] = useState<Class | null>(null);
  const [classSubjects, setClassSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    const foundClass = classes.find(c => c.id === classId);
    if (foundClass) {
      setCurrentClass(foundClass);
      setClassSubjects(subjects.filter(s => s.classId === foundClass.id));
    } else {
        toast({ title: 'Class not found', variant: 'destructive' });
        router.push('/');
    }
  }, [classId, classes, subjects, router, toast]);

  const getUnitsForSubject = (subjectId: string): Unit[] => {
    return units.filter(u => u.subjectId === subjectId);
  };
  
  const handleEnroll = (subjectName: string) => {
    toast({
        title: "Enrollment Successful",
        description: `You have been enrolled in ${subjectName}.`
    });
  }

  if (!currentClass) {
    return <DashboardLayout><div>Loading...</div></DashboardLayout>;
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div>
          <Button variant="ghost" onClick={() => router.push('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to All Classes
          </Button>
        </div>
        <div className="grid gap-2">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">{currentClass.name}</h1>
          <p className="text-muted-foreground">Select a subject to enroll and start learning.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classSubjects.map((subject) => {
            const subjectUnits = getUnitsForSubject(subject.id);
            return (
              <Card key={subject.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle>{subject.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow">
                  {subjectUnits.length > 0 ? (
                     <div className="space-y-2">
                      <h4 className="text-sm font-medium text-muted-foreground">Units</h4>
                      <ul className="space-y-2">
                        {subjectUnits.slice(0, 4).map((unit) => (
                           <li key={unit.id} className="flex items-center gap-2">
                            <Bookmark className="h-4 w-4 text-primary" />
                            <span className="font-medium">{unit.name}</span>
                          </li>
                        ))}
                        {subjectUnits.length > 4 && (
                            <li className="text-sm text-muted-foreground">+ {subjectUnits.length - 4} more...</li>
                        )}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No units have been added to this subject yet.</p>
                  )}
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={() => handleEnroll(subject.name)}>Enroll</Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
         {classSubjects.length === 0 && (
             <div className="text-center py-10 text-muted-foreground border-2 border-dashed rounded-lg">
                <p>No subjects found for this class.</p>
            </div>
        )}
      </main>
    </DashboardLayout>
  );
}
