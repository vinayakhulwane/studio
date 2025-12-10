'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2, Search } from 'lucide-react';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { useUser } from '@/contexts/user-context';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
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
import type { NumericalProblem } from '@/lib/types';
import { numericalProblems as initialNumericals } from '@/lib/numericals-data';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { Textarea } from '@/components/ui/textarea';

const numericalFormSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  unit: z.string().min(1, { message: 'Unit name is required.' }),
  content: z.string().min(1, { message: 'Content is required.' }),
});

export default function NumericalManagementPage() {
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [numericals, setNumericals] = useState<NumericalProblem[]>(initialNumericals);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedNumerical, setSelectedNumerical] = useState<NumericalProblem | null>(null);
  const [filters, setFilters] = useState({ unit: '', content: '' });

  const form = useForm<z.infer<typeof numericalFormSchema>>({
    resolver: zodResolver(numericalFormSchema),
  });
  
  useEffect(() => {
    if (!user || !user.permissions?.includes('lesson_editor')) {
      router.push('/');
    }
  }, [user, router]);
  
  if (!user || !user.permissions?.includes('lesson_editor')) {
    return null;
  }
  
  const handleCreate = (values: z.infer<typeof numericalFormSchema>) => {
    // This is a simplified version. The full implementation would be more complex.
    const newNumerical: NumericalProblem = {
      id: `num-${Date.now()}`,
      title: values.title,
      unit: values.unit,
      difficulty: 'Medium',
      language: 'English',
      protected: false,
      allowBackNavigation: true,
      ownerId: user.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'Draft',
      givenData: [],
      steps: [
        { 
          id: 'step-1',
          type: 'info',
          title: 'Problem Statement',
          question: values.content,
          hint: '',
          points: 0
        }
      ],
    };
    setNumericals((prev) => [...prev, newNumerical]);
    toast({
      title: 'Numerical Created',
      description: `Problem "${values.title}" has been created.`,
    });
    form.reset({ title: '', unit: '', content: '' });
    setCreateDialogOpen(false);
  };
  
  const handleEdit = (values: z.infer<typeof numericalFormSchema>) => {
    if (!selectedNumerical) return;

    const updatedContentStep = selectedNumerical.steps.length > 0 
      ? { ...selectedNumerical.steps[0], question: values.content } 
      : { id: 'step-1', type: 'info', title: 'Problem Statement', question: values.content, hint: '', points: 0 };
    
    const updatedSteps = selectedNumerical.steps.length > 0 
      ? [updatedContentStep, ...selectedNumerical.steps.slice(1)]
      : [updatedContentStep];

    const updatedNumerical = {
      ...selectedNumerical,
      title: values.title,
      unit: values.unit,
      steps: updatedSteps,
      updatedAt: new Date().toISOString(),
    };

    setNumericals((prev) =>
      prev.map((n) => (n.id === selectedNumerical.id ? updatedNumerical : n))
    );
    toast({
      title: 'Numerical Updated',
      description: `Problem "${values.title}" has been updated.`,
    });
    setEditDialogOpen(false);
    setSelectedNumerical(null);
  };

  const handleDelete = (numericalId: string) => {
    setNumericals((prev) => prev.filter((n) => n.id !== numericalId));
    toast({
      title: 'Numerical Deleted',
      description: 'The numerical problem has been successfully deleted.',
    });
  };

  const openEditDialog = (numerical: NumericalProblem) => {
    setSelectedNumerical(numerical);
    form.reset({
      title: numerical.title,
      unit: numerical.unit,
      content: numerical.steps[0]?.question || '',
    });
    setEditDialogOpen(true);
  };

  const handleFilterChange = (filterName: 'unit' | 'content', value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const filteredNumericals = numericals.filter(n => {
    const unitMatch = filters.unit ? n.unit.toLowerCase().includes(filters.unit.toLowerCase()) : true;
    const contentMatch = filters.content ? n.steps.some(s => s.question.toLowerCase().includes(filters.content.toLowerCase())) : true;
    return unitMatch && contentMatch;
  });

  const allUnits = [...new Set(numericals.map(n => n.unit))];

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Numerical Management</h1>
            <p className="text-muted-foreground">
              Create, edit, and manage numerical problems for lessons.
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Numerical Problem
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Numerical Problem</DialogTitle>
                <DialogDescription>
                  Add a new problem by filling out the form below.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCreate)} className="space-y-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="unit" render={({ field }) => (
                    <FormItem><FormLabel>Unit Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="content" render={({ field }) => (
                    <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <DialogFooter>
                    <Button type="submit">Create Problem</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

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
                   placeholder="Filter by content..." 
                   className="pl-8"
                   value={filters.content}
                   onChange={(e) => handleFilterChange('content', e.target.value)}
                  />
              </div>
              <Select onValueChange={(value) => handleFilterChange('unit', value === 'all' ? '' : value)}>
                <SelectTrigger className="w-full md:w-[180px]">
                  <SelectValue placeholder="Filter by Unit" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Units</SelectItem>
                  {allUnits.map(unit => <SelectItem key={unit} value={unit}>{unit}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Sr. No.</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Unit Name</TableHead>
                  <TableHead>Content Preview</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNumericals.map((numerical, index) => (
                  <TableRow key={numerical.id}>
                    <TableCell>{index + 1}</TableCell>
                    <TableCell className="font-medium">{numerical.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{numerical.unit}</Badge>
                    </TableCell>
                    <TableCell className="max-w-[300px] truncate">
                      {numerical.steps[0]?.question || 'No content'}
                    </TableCell>
                    <TableCell>
                       <Badge variant={numerical.status === 'Published' ? 'default' : 'secondary'}>
                        {numerical.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="sm" onClick={() => openEditDialog(numerical)}>
                        Edit
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" disabled={numerical.protected && user.role !== 'superadmin'}>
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
          </CardContent>
        </Card>

        {selectedNumerical && (
          <Dialog open={isEditDialogOpen} onOpenChange={setEditDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Numerical: {selectedNumerical.title}</DialogTitle>
                <DialogDescription>
                  Update the problem details below.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleEdit)} className="space-y-4">
                   <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="unit" render={({ field }) => (
                    <FormItem><FormLabel>Unit Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="content" render={({ field }) => (
                    <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <DialogFooter>
                    <Button type="submit">Save Changes</Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        )}
      </main>
    </DashboardLayout>
  );
}
