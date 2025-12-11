
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2, Check, ChevronsUpDown } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Subject } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const subjectFormSchema = z.object({
  name: z.string().min(1, 'Subject name is required'),
  classId: z.string().min(1, 'You must select a class'),
});

export default function SubjectManagementPage() {
  const { user, subjects, classes, addSubject, updateSubject, deleteSubject } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [classFilter, setClassFilter] = useState('');


  const form = useForm<z.infer<typeof subjectFormSchema>>({
    resolver: zodResolver(subjectFormSchema),
    defaultValues: { name: '', classId: '' },
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    if (editingSubject) {
      form.reset({ name: editingSubject.name, classId: editingSubject.classId });
    } else {
      form.reset({ name: '', classId: '' });
    }
  }, [editingSubject, form]);

  const openDialog = (sub: Subject | null = null) => {
    setEditingSubject(sub);
    setDialogOpen(true);
  };

  const handleFormSubmit = (values: z.infer<typeof subjectFormSchema>) => {
    if (editingSubject) {
      updateSubject(editingSubject.id, values);
      toast({ title: 'Subject Updated', description: `Subject "${values.name}" has been updated.` });
    } else {
      addSubject(values);
      toast({ title: 'Subject Created', description: `Subject "${values.name}" has been created.` });
    }
    form.reset({ name: '', classId: '' });
    setDialogOpen(false);
    setEditingSubject(null);
  };

  const handleDelete = (subjectId: string) => {
    deleteSubject(subjectId);
    toast({ title: 'Subject Deleted', description: 'The subject has been successfully deleted.' });
  };

  const getClassName = (classId: string) => {
    return classes.find(c => c.id === classId)?.name || 'Unknown Class';
  };

  const filteredSubjects = subjects.filter(subject => 
    !classFilter || subject.classId === classFilter
  );

  if (!user || user.role !== 'admin') {
    return null;
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Subject Management</h1>
            <p className="text-muted-foreground">Manage subjects and associate them with classes.</p>
          </div>
          <Button onClick={() => openDialog()} disabled={classes.length === 0}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Subject
          </Button>
        </div>
        
        {classes.length === 0 && (
            <Card className="bg-yellow-50 border-yellow-200">
                <CardHeader>
                    <CardTitle className="text-yellow-900">Add a Class First</CardTitle>
                    <CardDescription className="text-yellow-700">
                        You need to create at least one class before you can add subjects.
                        <Button variant="link" className="p-0 h-auto ml-1" onClick={() => router.push('/admin/classes')}>Go to Class Management</Button>
                    </CardDescription>
                </CardHeader>
            </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Existing Subjects</CardTitle>
            <CardDescription>A list of all subjects on the platform.</CardDescription>
             <div className="pt-4">
                <Select onValueChange={(value) => setClassFilter(value === 'all' ? '' : value)}>
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Filter by class..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Classes</SelectItem>
                        {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Subject Name</TableHead>
                  <TableHead>Associated Class</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSubjects.map((sub) => (
                  <TableRow key={sub.id}>
                    <TableCell className="font-medium">{sub.name}</TableCell>
                    <TableCell><Badge variant="outline">{getClassName(sub.classId)}</Badge></TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => openDialog(sub)}>Edit</Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4" /></Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>This action cannot be undone. This will permanently delete the subject.</AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(sub.id)}>Delete</AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
             {filteredSubjects.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                    No subjects found for the selected filter.
                </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSubject ? 'Edit Subject' : 'Create New Subject'}</DialogTitle>
            <DialogDescription>{editingSubject ? 'Update the subject details below.' : 'Add a new subject by filling out the form.'}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Engineering Mechanics" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="classId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a class for this subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {classes.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id}>
                            {cls.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">{editingSubject ? 'Save Changes' : 'Create Subject'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
