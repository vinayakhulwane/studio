
'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2, Search, Upload, ChevronsUpDown, X } from 'lucide-react';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/hooks/use-user';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import type { NumericalProblem, ProblemCategory, Subject as SubjectType, Unit as UnitType } from '@/lib/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { deleteNumerical, importNumerical } from './actions';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Checkbox } from '@/components/ui/checkbox';

const categoryFormSchema = z.object({
    name: z.string().min(1, "Category name is required"),
    classId: z.string().min(1, "Class is required"),
    subjectId: z.string().min(1, "Subject is required"),
    unitId: z.string().min(1, "Unit is required"),
    problemIds: z.array(z.string()).min(1, "You must select at least one problem"),
});

export default function NumericalManagementPage() {
  const { user, numericals, addNumerical, deleteNumericalState, units, classes, subjects, problemCategories, addProblemCategory, updateProblemCategory, deleteProblemCategory } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [filters, setFilters] = useState({ unitId: '', content: '' });
  const [categoryFilters, setCategoryFilters] = useState({ classId: '', subjectId: '', unitId: '' });
  const [isCategoryOpen, setCategoryOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isClient, setIsClient] = useState(false);
  const [editingCategory, setEditingCategory] = useState<ProblemCategory | null>(null);
  const categoryFormCardRef = useRef<HTMLDivElement>(null);


  const categoryForm = useForm<z.infer<typeof categoryFormSchema>>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      name: '',
      classId: '',
      subjectId: '',
      unitId: '',
      problemIds: [],
    },
  });

  const watchCategoryForm = categoryForm.watch();

  const filteredSubjectsForCategoryForm = useMemo(() => {
    return subjects.filter(s => s.classId === watchCategoryForm.classId);
  }, [subjects, watchCategoryForm.classId]);

  const filteredUnitsForCategoryForm = useMemo(() => {
    return units.filter(u => u.subjectId === watchCategoryForm.subjectId);
  }, [units, watchCategoryForm.subjectId]);
  
  const problemsForCategorySelection = useMemo(() => {
    if (!watchCategoryForm.unitId) return [];
    return numericals.filter(n => n.unitId === watchCategoryForm.unitId);
  }, [numericals, watchCategoryForm.unitId]);


  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (isClient && (!user || !user.permissions?.includes('lesson_editor'))) {
      router.push('/');
    }
  }, [user, router, isClient]);

   useEffect(() => {
    if (editingCategory) {
      const unit = units.find(u => u.id === editingCategory.unitId);
      const subject = subjects.find(s => s.id === unit?.subjectId);
      
      categoryForm.reset({
        name: editingCategory.name,
        classId: subject?.classId || '',
        subjectId: unit?.subjectId || '',
        unitId: editingCategory.unitId,
        problemIds: editingCategory.numericalProblemIds,
      });
      setCategoryOpen(true);
      setTimeout(() => categoryFormCardRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [editingCategory, categoryForm, units, subjects]);
  
  const canModifyProblem = (problem: NumericalProblem) => {
    if (!user) return false;
    if (user.role === 'superadmin') return true;
    if (problem.protected) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'instructor' && problem.ownerId === user.id) return true;
    return false;
  };

  const handleDelete = async (numericalId: string) => {
    const problemToDelete = numericals.find(n => n.id === numericalId);
    if (!problemToDelete) return;
    
    if (!canModifyProblem(problemToDelete)) {
        toast({
            variant: 'destructive',
            title: 'Permission Denied',
            description: 'You do not have permission to delete this problem.',
        });
        return;
    }

    const result = await deleteNumerical(numericalId);
    if (result.success) {
        deleteNumericalState(numericalId);
        toast({
          title: 'Numerical Deleted',
          description: 'The numerical problem has been successfully deleted.',
        });
    } else {
        toast({
            variant: 'destructive',
            title: 'Delete Failed',
            description: result.error || 'An unknown error occurred.',
        });
    }
  };

  const handleFilterChange = (filterName: 'unitId' | 'content', value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };
  
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const content = e.target?.result as string;
        const result = await importNumerical(content, user.id, numericals);
        
        if (result.success && result.problem) {
            addNumerical(result.problem);
            toast({ title: 'Success', description: 'Problem imported successfully.' });
        } else {
           const errorMessages = result.errors ? JSON.stringify(result.errors, null, 2) : 'An unknown error occurred.';
           toast({
            variant: 'destructive',
            title: 'Import Failed',
            description: <pre className="mt-2 w-[340px] rounded-md bg-slate-950 p-4"><code className="text-white">{errorMessages}</code></pre>,
          });
        }

      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Invalid File',
          description: 'The uploaded file could not be parsed.',
        });
      } finally {
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    };
    reader.readAsText(file);
  };


  const filteredNumericals = numericals.filter(n => {
    const unitMatch = filters.unitId ? n.unitId === filters.unitId : true;
    const contentMatch = filters.content ? (n.title.toLowerCase().includes(filters.content.toLowerCase()) || n.steps.some(s => s.question.toLowerCase().includes(filters.content.toLowerCase()))) : true;
    return unitMatch && contentMatch;
  });

  const getUnitName = (unitId: string) => {
    return units.find(u => u.id === unitId)?.name || 'Unknown';
  }

  const handleCategoryFormSubmit = (values: z.infer<typeof categoryFormSchema>) => {
    if (editingCategory) {
        updateProblemCategory(editingCategory.id, {
            name: values.name,
            unitId: values.unitId,
            numericalProblemIds: values.problemIds,
        });
        toast({ title: "Category Updated", description: `Category "${values.name}" has been updated.` });
    } else {
        addProblemCategory({
            name: values.name,
            unitId: values.unitId,
            numericalProblemIds: values.problemIds,
        });
        toast({ title: "Category Created", description: `Category "${values.name}" has been created.` });
    }
    setEditingCategory(null);
    categoryForm.reset({ name: '', classId: '', subjectId: '', unitId: '', problemIds: [] });
  }

  const handleDeleteCategory = (categoryId: string) => {
      deleteProblemCategory(categoryId);
      toast({ title: "Category Deleted" });
  }

   const handleCategoryFilterChange = (filterName: 'classId' | 'subjectId' | 'unitId', value: string) => {
    const newFilters = { ...categoryFilters, [filterName]: value };
    if (filterName === 'classId') newFilters.subjectId = '';
    if (filterName === 'subjectId') newFilters.unitId = '';
    setCategoryFilters(newFilters);
  };

  const filteredSubjectsForFilter = useMemo(() => subjects.filter(s => s.classId === categoryFilters.classId), [subjects, categoryFilters.classId]);
  const filteredUnitsForFilter = useMemo(() => units.filter(u => u.subjectId === categoryFilters.subjectId), [units, categoryFilters.subjectId]);

  const filteredCategories = useMemo(() => {
    return problemCategories.filter(cat => {
        const unit = units.find(u => u.id === cat.unitId);
        if (!unit) return false;
        const subject = subjects.find(s => s.id === unit.subjectId);
        if (!subject) return false;

        const unitMatch = !categoryFilters.unitId || cat.unitId === categoryFilters.unitId;
        const subjectMatch = !categoryFilters.subjectId || unit.subjectId === categoryFilters.subjectId;
        const classMatch = !categoryFilters.classId || subject.classId === categoryFilters.classId;
        
        return unitMatch && subjectMatch && classMatch;
    });
  }, [problemCategories, units, subjects, categoryFilters]);

  const getCategoryContext = (category: ProblemCategory) => {
    const unit = units.find(u => u.id === category.unitId);
    if (!unit) return { unitName: 'N/A', subjectName: 'N/A', className: 'N/A'};
    const subject = subjects.find(s => s.id === unit.subjectId);
    if (!subject) return { unitName: unit.name, subjectName: 'N/A', className: 'N/A'};
    const cls = classes.find(c => c.id === subject.classId);
    return { unitName: unit.name, subjectName: subject.name, className: cls?.name || 'N/A' };
  }
  
  const cancelEdit = () => {
    setEditingCategory(null);
    categoryForm.reset({ name: '', classId: '', subjectId: '', unitId: '', problemIds: [] });
  }

  if (!isClient || !user || !user.permissions?.includes('lesson_editor')) {
    return null;
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Numerical Management</h1>
            <p className="text-muted-foreground">
              Create, edit, and manage numerical problems and categories.
            </p>
          </div>
          <div className="flex gap-2">
             <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileImport}
                accept=".json"
                className="hidden"
            />
             <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Upload className="mr-2 h-4 w-4" />
              Import JSON
            </Button>
            <Button onClick={() => router.push('/admin/numericals/new')}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Numerical Problem
            </Button>
          </div>
        </div>

        <Collapsible open={isCategoryOpen} onOpenChange={setCategoryOpen} className="space-y-2">
            <div className="flex items-center justify-between space-x-4">
                <h2 className="text-lg font-semibold">Problem Categories</h2>
                <CollapsibleTrigger asChild>
                <Button variant="ghost" size="sm" className="w-9 p-0">
                    <ChevronsUpDown className="h-4 w-4" />
                    <span className="sr-only">Toggle</span>
                </Button>
                </CollapsibleTrigger>
            </div>
            <CollapsibleContent className="space-y-6">
                <Card ref={categoryFormCardRef}>
                    <CardHeader>
                        <CardTitle>{editingCategory ? `Edit Category: ${editingCategory.name}`: 'Create New Category'}</CardTitle>
                        <CardDescription>{editingCategory ? 'Modify the details below.' : 'Name a category, filter to find problems, then select them to group them together.'}</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Form {...categoryForm}>
                            <form onSubmit={categoryForm.handleSubmit(handleCategoryFormSubmit)} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <FormField control={categoryForm.control} name="name" render={({field}) => (
                                        <FormItem className="lg:col-span-4">
                                            <FormLabel>Category Name</FormLabel>
                                            <FormControl><Input placeholder="e.g., Moment of Inertia Problems" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                     <FormField control={categoryForm.control} name="classId" render={({field}) => (
                                        <FormItem><FormLabel>Class</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value}><FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select Class" /></SelectTrigger>
                                        </FormControl><SelectContent>{classes.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                                     )} />
                                     <FormField control={categoryForm.control} name="subjectId" render={({field}) => (
                                        <FormItem><FormLabel>Subject</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value} disabled={!watchCategoryForm.classId}><FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
                                        </FormControl><SelectContent>{filteredSubjectsForCategoryForm.map(s=><SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                                     )} />
                                      <FormField control={categoryForm.control} name="unitId" render={({field}) => (
                                        <FormItem><FormLabel>Unit</FormLabel>
                                        <Select onValueChange={field.onChange} value={field.value} disabled={!watchCategoryForm.subjectId}><FormControl>
                                            <SelectTrigger><SelectValue placeholder="Select Unit" /></SelectTrigger>
                                        </FormControl><SelectContent>{filteredUnitsForCategoryForm.map(u=><SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>
                                     )} />
                                </div>
                                
                                {problemsForCategorySelection.length > 0 && (
                                    <FormField control={categoryForm.control} name="problemIds" render={() => (
                                        <FormItem>
                                            <div className="mb-2"><FormLabel>Select Problems</FormLabel></div>
                                            <div className="max-h-60 overflow-y-auto rounded-md border p-4 space-y-2">
                                                {problemsForCategorySelection.map(item => (
                                                     <FormField
                                                        key={item.id}
                                                        control={categoryForm.control}
                                                        name="problemIds"
                                                        render={({ field }) => (
                                                            <FormItem key={item.id} className="flex flex-row items-start space-x-3 space-y-0">
                                                                <FormControl>
                                                                    <Checkbox
                                                                        checked={field.value?.includes(item.id)}
                                                                        onCheckedChange={(checked) => {
                                                                            return checked
                                                                            ? field.onChange([...(field.value || []), item.id])
                                                                            : field.onChange(field.value?.filter((value) => value !== item.id))
                                                                        }}
                                                                    />
                                                                </FormControl>
                                                                <FormLabel className="font-normal">#{item.problemCode}: {item.title}</FormLabel>
                                                            </FormItem>
                                                        )}
                                                     />
                                                ))}
                                            </div>
                                            <FormMessage />
                                        </FormItem>
                                    )} />
                                )}
                                
                                <div className="flex gap-2">
                                    <Button type="submit">
                                        {editingCategory ? 'Save Changes' : <><PlusCircle className="mr-2 h-4 w-4" /> Create Category</>}
                                    </Button>
                                    {editingCategory && (
                                        <Button type="button" variant="outline" onClick={cancelEdit}>
                                            Cancel
                                        </Button>
                                    )}
                                </div>
                            </form>
                        </Form>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Existing Categories</CardTitle>
                        <div className="pt-4 flex gap-4">
                            <Select onValueChange={(v) => handleCategoryFilterChange('classId', v === 'all' ? '' : v)} value={categoryFilters.classId}>
                                <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter by class..." /></SelectTrigger>
                                <SelectContent><SelectItem value="all">All Classes</SelectItem>{classes.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                            </Select>
                            <Select onValueChange={(v) => handleCategoryFilterChange('subjectId', v === 'all' ? '' : v)} value={categoryFilters.subjectId} disabled={!categoryFilters.classId}>
                                <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter by subject..." /></SelectTrigger>
                                <SelectContent><SelectItem value="all">All Subjects</SelectItem>{filteredSubjectsForFilter.map(s=><SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                            </Select>
                            <Select onValueChange={(v) => handleCategoryFilterChange('unitId', v === 'all' ? '' : v)} value={categoryFilters.unitId} disabled={!categoryFilters.subjectId}>
                                <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter by unit..." /></SelectTrigger>
                                <SelectContent><SelectItem value="all">All Units</SelectItem>{filteredUnitsForFilter.map(u=><SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                            </Select>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader><TableRow><TableHead>Category</TableHead><TableHead>Unit</TableHead><TableHead>Subject</TableHead><TableHead>Class</TableHead><TableHead># Problems</TableHead><TableHead className="text-right">Actions</TableHead></TableRow></TableHeader>
                            <TableBody>
                                {filteredCategories.map(cat => {
                                    const { unitName, subjectName, className } = getCategoryContext(cat);
                                    return (
                                        <TableRow key={cat.id}>
                                            <TableCell className="font-medium">{cat.name}</TableCell>
                                            <TableCell><Badge variant="outline">{unitName}</Badge></TableCell>
                                            <TableCell><Badge variant="secondary">{subjectName}</Badge></TableCell>
                                            <TableCell>{className}</TableCell>
                                            <TableCell><Badge>{cat.numericalProblemIds.length}</Badge></TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="outline" size="sm" onClick={() => setEditingCategory(cat)}>Edit</Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild><Button variant="destructive" size="sm" className="ml-2"><Trash2 /></Button></AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete the category.</AlertDialogDescription></AlertDialogHeader>
                                                        <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => handleDeleteCategory(cat.id)}>Delete</AlertDialogAction></AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                        </Table>
                         {filteredCategories.length === 0 && <p className="text-center text-muted-foreground py-4">No categories found for the current filter.</p>}
                    </CardContent>
                </Card>

            </CollapsibleContent>
        </Collapsible>


        <Card>
          <CardHeader>
            <CardTitle>Problem Bank</CardTitle>
            <CardDescription>
              A list of all numerical problems available.
            </CardDescription>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative w-full md:w-1/3">
                 <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                 <Input 
                   placeholder="Filter by title or content..." 
                   className="pl-8"
                   value={filters.content}
                   onChange={(e) => handleFilterChange('content', e.target.value)}
                  />
              </div>
              <Select onValueChange={(value) => handleFilterChange('unitId', value === 'all' ? '' : value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Units</SelectItem>
                  {units.map(unit => <SelectItem key={unit.id} value={unit.id}>{unit.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">Problem Code</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Unit Name</TableHead>
                  <TableHead>Content Preview</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNumericals.map((numerical) => (
                  <TableRow key={numerical.id}>
                    <TableCell>#{numerical.problemCode}</TableCell>
                    <TableCell className="font-medium">{numerical.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{getUnitName(numerical.unitId)}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {numerical.steps[0]?.question || 'No content'}
                    </TableCell>
                    <TableCell>
                       <Badge variant={numerical.status === 'Published' ? 'default' : 'secondary'}>
                        {numerical.status}
                      </Badge>
                       {numerical.protected && <Badge variant="destructive" className="ml-2">Protected</Badge>}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => router.push(`/admin/numericals/${numerical.id}`)} disabled={!canModifyProblem(numerical)}>
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button variant="destructive" size="sm" disabled={!canModifyProblem(numerical)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This action cannot be undone. This will permanently delete the numerical problem.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDelete(numerical.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
             {filteredNumericals.length === 0 && (
                <div className="text-center py-10 text-muted-foreground">
                    No problems found. Try adjusting your filters or adding a new problem.
                </div>
            )}
          </CardContent>
        </Card>
      </main>
    </DashboardLayout>
  );
}

      