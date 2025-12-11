
'use client';

import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2 } from 'lucide-react';
import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import type { Unit, Subject } from '@/lib/types';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';

const unitFormSchema = z.object({
  name: z.string().min(1, 'Unit name is required'),
  classId: z.string().min(1, 'You must select a class'),
  subjectId: z.string().min(1, 'You must select a subject'),
});

export default function UnitManagementPage() {
  const { user, units, subjects, classes, addUnit, updateUnit, deleteUnit } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
  const [filters, setFilters] = useState({ classId: '', subjectId: '' });

  const form = useForm<z.infer<typeof unitFormSchema>>({
    resolver: zodResolver(unitFormSchema),
    defaultValues: { name: '', classId: '', subjectId: '' },
  });

  const watchedClassId = useWatch({ control: form.control, name: 'classId' });

  const availableSubjectsForForm = useMemo(() => {
    if (!watchedClassId) return [];
    return subjects.filter(s => s.classId === watchedClassId);
  }, [watchedClassId, subjects]);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    if (form.getValues('subjectId') && !availableSubjectsForForm.some(s => s.id === form.getValues('subjectId'))) {
        form.setValue('subjectId', '');
    }
  }, [availableSubjectsForForm, form]);

  if (!user || user.role !== 'admin') {
    return null;
  }

  const openDialog = (unit: Unit | null = null) => {
    setEditingUnit(unit);
    if (unit) {
      const subject = subjects.find(s => s.id === unit.subjectId);
      form.reset({ name: unit.name, subjectId: unit.subjectId, classId: subject?.classId || '' });
    } else {
      form.reset({ name: '', classId: '', subjectId: '' });
    }
    setDialogOpen(true);
  };

  const handleFormSubmit = (values: z.infer<typeof unitFormSchema>) => {
    const { classId, ...unitData } = values; 
    if (editingUnit) {
      updateUnit(editingUnit.id, unitData);
      toast({ title: 'Unit Updated', description: `Unit "${values.name}" has been updated.` });
    } else {
      addUnit(unitData);
      toast({ title: 'Unit Created', description: `Unit "${values.name}" has been created.` });
    }
    form.reset({ name: '', classId: '', subjectId: '' });
    setDialogOpen(false);
    setEditingUnit(null);
  };

  const handleDelete = (unitId: string) => {
    deleteUnit(unitId);
    toast({ title: 'Unit Deleted', description: 'The unit has been successfully deleted.' });
  };

  const getUnitContext = (unit: Unit) => {
      const subject = subjects.find(s => s.id === unit.subjectId);
      if (!subject) return { subjectName: 'Unknown Subject', className: 'Unknown Class' };
      const cls = classes.find(c => c.id === subject.classId);
      return { subjectName: subject.name, className: cls?.name || 'Unknown Class' };
  }

  const handleFilterChange = (filterName: 'classId' | 'subjectId', value: string) => {
      const newFilters = { ...filters, [filterName]: value };
      if (filterName === 'classId') {
          newFilters.subjectId = '';
      }
      setFilters(newFilters);
  }

  const availableSubjectsForFilter = useMemo(() => {
      if (!filters.classId) return [];
      return subjects.filter(s => s.classId === filters.classId);
  }, [filters.classId, subjects]);

  const filteredUnits = useMemo(() => {
      return units.filter(unit => {
          const subject = subjects.find(s => s.id === unit.subjectId);
          const classMatch = !filters.classId || (subject && subject.classId === filters.classId);
          const subjectMatch = !filters.subjectId || unit.subjectId === filters.subjectId;
          return classMatch && subjectMatch;
      });
  }, [units, subjects, filters]);


  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Unit Management</h1>
            <p className="text-muted-foreground">Organize subjects into smaller units.</p>
          </div>
          <Button onClick={() => openDialog()} disabled={subjects.length === 0}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add Unit
          </Button>
        </div>
        
        {subjects.length === 0 && (
            <Card className="bg-yellow-50 border-yellow-200">
                <CardHeader>
                    <CardTitle className="text-yellow-900">Add a Subject First</CardTitle>
                    <CardDescription className="text-yellow-700">
                        You need to create at least one subject before you can add units.
                        <Button variant="link" className="p-0 h-auto ml-1" onClick={() => router.push('/admin/subjects')}>Go to Subject Management</Button>
                    </CardDescription>
                </CardHeader>
            </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle>Existing Units</CardTitle>
            <CardDescription>A list of all units on the platform.</CardDescription>
            <div className="pt-4 flex gap-4">
                 <Select onValueChange={(value) => handleFilterChange('classId', value === 'all' ? '' : value)} value={filters.classId}>
                    <SelectTrigger className="w-[240px]">
                        <SelectValue placeholder="Filter by class..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Classes</SelectItem>
                        {classes.map((cls) => (
                            <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                 <Select onValueChange={(value) => handleFilterChange('subjectId', value === 'all' ? '' : value)} value={filters.subjectId} disabled={!filters.classId}>
                    <SelectTrigger className="w-[240px]">
                        <SelectValue placeholder="Filter by subject..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Subjects</SelectItem>
                         {availableSubjectsForFilter.map((sub) => (
                            <SelectItem key={sub.id} value={sub.id}>{sub.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Unit Name</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUnits.map((unit) => {
                  const { subjectName, className } = getUnitContext(unit);
                  return (
                    <TableRow key={unit.id}>
                        <TableCell className="font-medium">{unit.name}</TableCell>
                        <TableCell><Badge variant="secondary">{subjectName}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{className}</Badge></TableCell>
                        <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => openDialog(unit)}>Edit</Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>This action cannot be undone. This will permanently delete the unit.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(unit.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
             {filteredUnits.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                    No units found for the selected filters.
                </div>
            )}
          </CardContent>
        </Card>
      </main>

      <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingUnit ? 'Edit Unit' : 'Create New Unit'}</DialogTitle>
            <DialogDescription>{editingUnit ? 'Update the unit details below.' : 'Add a new unit by filling out the form.'}</DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
               <FormField
                control={form.control}
                name="classId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Class</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="First, select a class" />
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
               <FormField
                control={form.control}
                name="subjectId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subject</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value} disabled={!watchedClassId}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Then, select a subject" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableSubjectsForForm.map((sub) => (
                          <SelectItem key={sub.id} value={sub.id}>
                            {sub.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Kinematics of Particles" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="submit">{editingUnit ? 'Save Changes' : 'Create Unit'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
