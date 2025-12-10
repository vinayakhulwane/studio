
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2 } from 'lucide-react';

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
import { Textarea } from '@/components/ui/textarea';

// Mock data for numerical problems
const initialNumericals = [
  { id: 'num-1', title: 'Lever Force Calculation', unitName: 'Simple Machines', content: 'A 5m lever needs to lift 100kg...' },
  { id: 'num-2', title: 'Voltage Drop', unitName: 'Basic Circuits', content: 'A circuit has a 10-ohm resistor...'},
  { id: 'num-3', title: 'Piston Work', unitName: 'Thermodynamics', content: 'Gas in a piston expands from...'},
];

const numericalFormSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  unitName: z.string().min(1, 'Unit name is required'),
  content: z.string().min(1, 'Content is required'),
});

export default function NumericalManagementPage() {
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [numericals, setNumericals] = useState(initialNumericals);
  const [filteredNumericals, setFilteredNumericals] = useState(initialNumericals);
  const [isCreateDialogOpen, setCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedNumerical, setSelectedNumerical] = useState<(typeof initialNumericals)[0] | null>(null);
  const [unitFilter, setUnitFilter] = useState('');
  const [contentFilter, setContentFilter] = useState('');

  const form = useForm<z.infer<typeof numericalFormSchema>>({
    resolver: zodResolver(numericalFormSchema),
    defaultValues: { title: '', unitName: '', content: '' },
  });

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      router.push('/');
    }
  }, [user, router]);

  useEffect(() => {
    let filtered = numericals;
    if (unitFilter) {
      filtered = filtered.filter(n => n.unitName.toLowerCase().includes(unitFilter.toLowerCase()));
    }
    if (contentFilter) {
      filtered = filtered.filter(n => n.content.toLowerCase().includes(contentFilter.toLowerCase()));
    }
    setFilteredNumericals(filtered);
  }, [unitFilter, contentFilter, numericals]);


  if (!user || user.role !== 'admin') {
    return null;
  }

  const handleCreateNumerical = (values: z.infer<typeof numericalFormSchema>) => {
    const newNumerical = { id: `num-${Date.now()}`, ...values };
    setNumericals(prev => [...prev, newNumerical]);
    toast({ title: 'Numerical Created', description: `Problem "${values.title}" has been created.` });
    form.reset();
    setCreateDialogOpen(false);
  };

  const handleEditNumerical = (values: z.infer<typeof numericalFormSchema>) => {
    if (!selectedNumerical) return;
    const updatedNumerical = { ...selectedNumerical, ...values };
    setNumericals(prev => prev.map(n => n.id === selectedNumerical.id ? updatedNumerical : n));
    toast({ title: 'Numerical Updated', description: `Problem "${values.title}" has been updated.` });
    setEditDialogOpen(false);
    setSelectedNumerical(null);
  };

  const handleDeleteNumerical = (numericalId: string) => {
    setNumericals(prev => prev.filter(n => n.id !== numericalId));
    toast({ title: 'Numerical Deleted', description: 'The problem has been deleted.' });
  };
  
  const openEditDialog = (numerical: (typeof initialNumericals)[0]) => {
    setSelectedNumerical(numerical);
    form.reset(numerical);
    setEditDialogOpen(true);
  }

  return (
    <DashboardLayout>
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tighter">Numerical Management</h1>
            <p className="text-muted-foreground">
              Create, update, and manage numerical problems for lessons.
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Numerical
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Numerical Problem</DialogTitle>
                <DialogDescription>
                    Fill in the details for the new numerical problem.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleCreateNumerical)} className="space-y-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input placeholder="e.g., Lever Force Calculation" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="unitName" render={({ field }) => (
                    <FormItem><FormLabel>Unit Name</FormLabel><FormControl><Input placeholder="e.g., Simple Machines" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="content" render={({ field }) => (
                    <FormItem><FormLabel>Content</FormLabel><FormControl><Textarea placeholder="A 5m lever needs to lift 100kg..." {...field} /></FormControl><FormMessage /></FormItem>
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
            <CardTitle>Numerical Problem Bank</CardTitle>
            <CardDescription>Search and manage all numerical problems.</CardDescription>
            <div className="flex gap-4 pt-4">
              <Input placeholder="Filter by Unit Name..." value={unitFilter} onChange={e => setUnitFilter(e.target.value)} className="max-w-xs" />
              <Input placeholder="Filter by Content..." value={contentFilter} onChange={e => setContentFilter(e.target.value)} className="max-w-xs" />
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Sr. No.</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Unit Name</TableHead>
                  <TableHead>Content</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNumericals.length > 0 ? (
                    filteredNumericals.map((numerical, index) => (
                    <TableRow key={numerical.id}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell className="font-medium">{numerical.title}</TableCell>
                        <TableCell>{numerical.unitName}</TableCell>
                        <TableCell><p className="truncate w-64">{numerical.content}</p></TableCell>
                        <TableCell className="text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => openEditDialog(numerical)}>Edit</Button>
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm"><Trash2 className="h-4 w-4" /></Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>This action cannot be undone. This will permanently delete the numerical problem.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDeleteNumerical(numerical.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                        </TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No results found.
                        </TableCell>
                    </TableRow>
                )}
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
                    Update the details for this numerical problem.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleEditNumerical)} className="space-y-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="unitName" render={({ field }) => (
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

    