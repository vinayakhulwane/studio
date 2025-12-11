
'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2, ArrowLeft, Search, X } from 'lucide-react';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import type { Lesson, NumericalProblem } from '@/lib/types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Switch } from '@/components/ui/switch';


const lessonEditorSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  topic: z.string().min(1, 'Topic is required'),
  published: z.boolean(),
});

export default function LessonEditorPage() {
  const { user, lessons, updateLesson, numericals } = useUser();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { id } = params;

  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [problemIds, setProblemIds] = useState<string[]>([]);

  const form = useForm<z.infer<typeof lessonEditorSchema>>({
    resolver: zodResolver(lessonEditorSchema),
    defaultValues: {
      title: '',
      topic: '',
      published: false,
    },
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
    const lessonData = lessons.find(l => l.id === id);
    if (lessonData) {
      setLesson(lessonData);
      setProblemIds(lessonData.numericalProblemIds || []);
      form.reset({
        title: lessonData.title,
        topic: lessonData.topic,
        published: lessonData.published,
      });
    } else {
        // if not found, redirect to lesson management page after a bit
        toast({
            title: 'Lesson not found',
            description: 'Redirecting to lesson management...',
            variant: 'destructive',
        });
        setTimeout(() => router.push('/admin/lessons'), 2000);
    }
  }, [id, user, lessons, router, form, toast]);

  if (!user || !lesson) {
    return <DashboardLayout><div>Loading...</div></DashboardLayout>;
  }

  const handleSave = (values: z.infer<typeof lessonEditorSchema>) => {
    const updatedLesson: Lesson = {
      ...lesson,
      ...values,
      numericalProblemIds: problemIds,
      updatedAt: new Date().toISOString(),
    };
    updateLesson(lesson.id, updatedLesson);
    toast({
      title: 'Lesson Saved',
      description: `The lesson "${values.title}" has been updated.`,
    });
    router.push('/admin/lessons');
  };

  const addProblemToLesson = (problemId: string) => {
    if (!problemIds.includes(problemId)) {
      setProblemIds(prev => [...prev, problemId]);
    }
  };

  const removeProblemFromLesson = (problemId: string) => {
    setProblemIds(prev => prev.filter(id => id !== problemId));
  };
  
  const problemsInLesson = problemIds.map(pid => numericals.find(n => n.id === pid)).filter(Boolean) as NumericalProblem[];
  const availableProblems = numericals.filter(p => !problemIds.includes(p.id));

  return (
    <DashboardLayout>
       <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSave)}>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
             <Button type="button" variant="ghost" size="sm" className="mb-4" onClick={() => router.push('/admin/lessons')}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Lessons
            </Button>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Edit Lesson</h1>
            <p className="text-muted-foreground">Manage lesson details and associated numerical problems.</p>
          </div>
           <div className="flex gap-2">
                <Button variant="outline" onClick={() => router.push('/admin/lessons')} type="button">
                  Cancel
                </Button>
                <Button type="submit">
                  Save Changes
                </Button>
              </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Lesson Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Lesson Title</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="topic"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Topic</FormLabel>
                                <FormControl><Input {...field} /></FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Numerical Problems</CardTitle>
                            <CardDescription>Add or remove problems from this lesson.</CardDescription>
                        </div>
                         <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline">
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Problem
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0">
                                <Command>
                                <CommandInput placeholder="Search problems..." />
                                <CommandList>
                                <CommandEmpty>No problems found.</CommandEmpty>
                                <CommandGroup>
                                    {availableProblems.map(problem => (
                                    <CommandItem
                                        key={problem.id}
                                        value={`${problem.title} ${problem.problemCode}`}
                                        onSelect={() => addProblemToLesson(problem.id)}
                                    >
                                        <div className="flex flex-col">
                                            <span className="font-medium">#{problem.problemCode}: {problem.title}</span>
                                            <span className="text-xs text-muted-foreground">{problem.unit}</span>
                                        </div>
                                    </CommandItem>
                                    ))}
                                </CommandGroup>
                                </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </CardHeader>
                    <CardContent>
                        {problemsInLesson.length === 0 ? (
                             <p className="text-center text-sm text-muted-foreground py-4">No problems added to this lesson yet.</p>
                        ) : (
                            <div className="space-y-3">
                                {problemsInLesson.map(problem => (
                                    <Card key={problem.id} className="flex items-center justify-between p-3">
                                        <div>
                                            <p className="font-medium">#{problem.problemCode}: {problem.title}</p>
                                            <p className="text-sm text-muted-foreground">{problem.unit} - {problem.difficulty}</p>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => removeProblemFromLesson(problem.id)}>
                                            <X className="h-4 w-4 text-destructive" />
                                        </Button>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </CardContent>
                 </Card>

            </div>
             <div className="col-span-1 flex flex-col gap-6 sticky top-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Settings</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <FormField
                            control={form.control}
                            name="published"
                            render={({ field }) => (
                            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                <FormLabel>Published</FormLabel>
                                <FormMessage />
                                </div>
                                <FormControl>
                                <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                />
                                </FormControl>
                            </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
             </div>
        </div>
      </main>
      </form>
      </Form>
    </DashboardLayout>
  );
}
