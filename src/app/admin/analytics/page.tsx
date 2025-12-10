
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, BookOpen, Target, Repeat } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/contexts/user-context';
import { lessons, lessonResults } from '@/lib/data';
import type { User, LessonResult } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';

export default function AnalyticsPage() {
  const { user, availableUsers } = useUser();
  const router = useRouter();
  const [openCollapsibles, setOpenCollapsibles] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  const students = availableUsers.filter((u) => u.role === 'student');

  const getStudentProgress = (studentId: string) => {
    const results = lessonResults.filter((r) => r.userId === studentId);
    const completed = results.length;
    const total = lessons.length;
    return { completed, total, percentage: total > 0 ? (completed / total) * 100 : 0, results };
  };

  const toggleUser = (userId: string) => {
    setOpenCollapsibles(prev => ({ ...prev, [userId]: !prev[userId] }));
  };

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">User Analytics</h1>
          <p className="text-muted-foreground">
            An overview of student progress and engagement.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Student Progress</CardTitle>
            <CardDescription>Click on a student to view their detailed analytics.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[80px]">Details</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Lessons Completed</TableHead>
                  <TableHead className="w-[200px]">Progress</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => {
                  const progress = getStudentProgress(student.id);
                  const isOpen = openCollapsibles[student.id] || false;
                  const studentInitials = student.name.split(' ').map(n => n[0]).join('');

                  return (
                    <Collapsible asChild key={student.id} open={isOpen} onOpenChange={() => toggleUser(student.id)}>
                      <>
                        <TableRow>
                          <TableCell>
                            <CollapsibleTrigger asChild>
                               <Button variant="ghost" size="sm" className="w-9 p-0">
                                {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                                <span className="sr-only">{isOpen ? 'Collapse' : 'Expand'}</span>
                              </Button>
                            </CollapsibleTrigger>
                          </TableCell>
                          <TableCell>
                             <div className="flex items-center gap-3">
                               <Avatar className="h-9 w-9">
                                 <AvatarImage src={`https://picsum.photos/seed/${student.id}/40/40`} alt={student.name} />
                                 <AvatarFallback>{studentInitials}</AvatarFallback>
                               </Avatar>
                               <span className="font-medium">{student.name}</span>
                            </div>
                          </TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{progress.completed} / {progress.total}</Badge>
                          </TableCell>
                          <TableCell>
                             <div className="flex items-center gap-2">
                               <Progress value={progress.percentage} className="h-2" />
                               <span className="text-xs text-muted-foreground">{Math.round(progress.percentage)}%</span>
                             </div>
                          </TableCell>
                        </TableRow>
                        <CollapsibleContent asChild>
                          <TableRow>
                            <TableCell colSpan={5} className="p-0">
                               <div className="p-6 bg-muted/50">
                                  <h3 className="font-bold mb-4">Detailed Analytics for {student.name}</h3>
                                  {progress.results.length > 0 ? (
                                    <div className="grid gap-4 md:grid-cols-2">
                                      {progress.results.map(result => {
                                        const lesson = lessons.find(l => l.id === result.lessonId);
                                        const totalAttempts = result.perStepDetails.reduce((sum, step) => sum + step.attempts, 0);

                                        return (
                                          <Card key={result.lessonId}>
                                            <CardHeader>
                                              <CardTitle className="text-base">{lesson?.title || 'Unknown Lesson'}</CardTitle>
                                            </CardHeader>
                                            <CardContent className="grid gap-4 text-sm">
                                               <div className="flex items-center justify-between">
                                                  <span className="text-muted-foreground flex items-center gap-2"><BookOpen className="h-4 w-4" /> Score</span>
                                                  <span>{result.score * 100}%</span>
                                               </div>
                                               <div className="flex items-center justify-between">
                                                  <span className="text-muted-foreground flex items-center gap-2"><Target className="h-4 w-4" /> Correct Steps</span>
                                                  <span>{result.perStepDetails.filter(s => s.correct).length} / {result.perStepDetails.length}</span>
                                               </div>
                                                <div className="flex items-center justify-between">
                                                  <span className="text-muted-foreground flex items-center gap-2"><Repeat className="h-4 w-4" /> Total Attempts</span>
                                                  <span>{totalAttempts}</span>
                                               </div>
                                            </CardContent>
                                          </Card>
                                        )
                                      })}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground text-center py-4">This student has not completed any lessons yet.</p>
                                  )}
                               </div>
                            </TableCell>
                          </TableRow>
                        </CollapsibleContent>
                      </>
                    </Collapsible>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </main>
    </DashboardLayout>
  );
}
