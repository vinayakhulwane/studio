
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, ChevronRight, BookOpen, Target, Repeat, ArrowLeft, Users, UserCheck, Trash2, Library, BookCopy } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { lessons, lessonResults } from '@/lib/data';
import type { LessonResult, Class, Subject } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


const StudentProgressView = () => {
  const { availableUsers } = useUser();
  const [openCollapsibles, setOpenCollapsibles] = useState<Record<string, boolean>>({});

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
                  <React.Fragment key={student.id}>
                    <TableRow>
                      <TableCell>
                         <Button variant="ghost" size="sm" className="w-9 p-0" onClick={() => toggleUser(student.id)}>
                          {isOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                          <span className="sr-only">{isOpen ? 'Collapse' : 'Expand'}</span>
                        </Button>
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
                    {isOpen && (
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
                    )}
                  </React.Fragment>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
   );
};

const StudentEnrollmentsView = () => {
    const { classes, subjects, enrollments, availableUsers, deleteEnrollment } = useUser();
    const [selectedClass, setSelectedClass] = useState<Class | null>(null);
    const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);

    const classSubjects = useMemo(() => {
        if (!selectedClass) return [];
        return subjects.filter(s => s.classId === selectedClass.id);
    }, [selectedClass, subjects]);

    const enrolledStudents = useMemo(() => {
        if (!selectedSubject) return [];
        const studentIdsInSubject = enrollments.filter(e => e.subjectId === selectedSubject.id).map(e => ({userId: e.userId, enrollmentId: e.id}));
        return availableUsers.filter(u => studentIdsInSubject.some(si => si.userId === u.id)).map(u => ({ ...u, enrollmentId: studentIdsInSubject.find(si => si.userId === u.id)!.enrollmentId }));
    }, [selectedSubject, enrollments, availableUsers]);

    const handleBack = () => {
        if (selectedSubject) setSelectedSubject(null);
        else if (selectedClass) setSelectedClass(null);
    }

    if (!selectedClass) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Select a Class</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {classes.map(cls => (
                        <Card key={cls.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedClass(cls)}>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-lg">{cls.name}</CardTitle>
                                <Library className="h-5 w-5 text-muted-foreground" />
                            </CardHeader>
                        </Card>
                    ))}
                </CardContent>
             </Card>
        );
    }

    if (!selectedSubject) {
        return (
            <Card>
                <CardHeader>
                    <Button variant="ghost" onClick={handleBack} className="mb-2"><ArrowLeft className="mr-2 h-4 w-4" />Back to Classes</Button>
                    <CardTitle>Select a Subject in {selectedClass.name}</CardTitle>
                </CardHeader>
                 <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {classSubjects.map(sub => (
                        <Card key={sub.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedSubject(sub)}>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <CardTitle className="text-lg">{sub.name}</CardTitle>
                                <BookCopy className="h-5 w-5 text-muted-foreground" />
                            </CardHeader>
                        </Card>
                    ))}
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <Button variant="ghost" onClick={handleBack} className="mb-2"><ArrowLeft className="mr-2 h-4 w-4" />Back to Subjects</Button>
                <CardTitle>Enrolled Students in {selectedSubject.name}</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader><TableRow><TableHead>Student</TableHead><TableHead>Email</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                    <TableBody>
                        {enrolledStudents.map(student => (
                            <TableRow key={student.id}>
                                <TableCell>{student.name}</TableCell>
                                <TableCell>{student.email}</TableCell>
                                <TableCell className="text-right">
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                            <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4 mr-2"/>Unenroll</Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will remove the student's enrollment from this subject.</AlertDialogDescription></AlertDialogHeader>
                                            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteEnrollment(student.enrollmentId)}>Confirm</AlertDialogAction></AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
                 {enrolledStudents.length === 0 && <p className="text-center text-muted-foreground py-4">No students are enrolled in this subject.</p>}
            </CardContent>
        </Card>
    )
}


export default function AnalyticsPage() {
  const { user } = useUser();
  const router = useRouter();
  const [view, setView] = useState<'main' | 'progress' | 'enrollments'>('main');
  
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);
  
  if (!user || user.role !== 'admin') {
    return null;
  }

  const renderContent = () => {
    switch(view) {
        case 'progress':
            return <StudentProgressView />;
        case 'enrollments':
            return <StudentEnrollmentsView />;
        case 'main':
        default:
            return (
                <div className="grid gap-6 md:grid-cols-2">
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('enrollments')}>
                        <CardHeader>
                            <UserCheck className="h-8 w-8 text-primary mb-2" />
                            <CardTitle>Student Enrollments</CardTitle>
                            <CardDescription>Manage which students are enrolled in each subject.</CardDescription>
                        </CardHeader>
                    </Card>
                     <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setView('progress')}>
                        <CardHeader>
                            <Users className="h-8 w-8 text-primary mb-2" />
                            <CardTitle>Student Progress</CardTitle>
                            <CardDescription>View detailed analytics of student lesson performance.</CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            );
    }
  }


  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="grid gap-4">
            {view !== 'main' && (
                <Button variant="ghost" onClick={() => setView('main')} className="justify-self-start">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Analytics Overview
                </Button>
            )}
          <h1 className="font-headline text-3xl font-bold tracking-tighter">User Analytics</h1>
          <p className="text-muted-foreground">
            An overview of student progress and engagement.
          </p>
        </div>
        {renderContent()}
      </main>
    </DashboardLayout>
  );
}
