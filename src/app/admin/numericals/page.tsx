
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, Trash2, Search, Upload } from 'lucide-react';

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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { deleteNumerical } from './actions';
import { NumericalProblemSchema } from '@/lib/validators';

export default function NumericalManagementPage() {
  const { user } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [numericals, setNumericals] = useState<NumericalProblem[]>(initialNumericals);
  const [filters, setFilters] = useState({ unit: '', content: '' });
  const [isImportOpen, setImportOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<z.ZodIssue[]>([]);
  const [parsedJson, setParsedJson] = useState<any>(null);

  useEffect(() => {
    if (!user || !user.permissions?.includes('lesson_editor')) {
      router.push('/');
    }
  }, [user, router]);
  
  // Re-sync with mock data in case of updates from editor
  useEffect(() => {
    setNumericals(initialNumericals);
  }, []);

  if (!user || !user.permissions?.includes('lesson_editor')) {
    return null;
  }
  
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
        setNumericals((prev) => prev.filter((n) => n.id !== numericalId));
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

  const handleFilterChange = (filterName: 'unit' | 'content', value: string) => {
    setFilters(prev => ({ ...prev, [filterName]: value }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const json = JSON.parse(content);
          
          // Add ownerId if it's missing for validation
          if (!json.ownerId && user) {
            json.ownerId = user.id;
          }

          const validation = NumericalProblemSchema.safeParse(json);
          if (validation.success) {
            setParsedJson(validation.data);
            setValidationErrors([]);
          } else {
            setValidationErrors(validation.error.issues);
            setParsedJson(null);
          }
        } catch (error) {
          toast({
            variant: 'destructive',
            title: 'Invalid JSON',
            description: 'The uploaded file could not be parsed as JSON.',
          });
          setValidationErrors([]);
          setParsedJson(null);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleImport = () => {
    if (parsedJson) {
      // Use sessionStorage to pass state as Next.js App Router `router.push` doesn't support state objects.
      sessionStorage.setItem('numerical_prefill', JSON.stringify(parsedJson));
      router.push('/admin/numericals/new');
      setImportOpen(false);
      setParsedJson(null);
      setValidationErrors([]);
    }
  };

  const filteredNumericals = numericals.filter(n => {
    const unitMatch = filters.unit ? n.unit.toLowerCase().includes(filters.unit.toLowerCase()) : true;
    const contentMatch = filters.content ? (n.title.toLowerCase().includes(filters.content.toLowerCase()) || n.steps.some(s => s.question.toLowerCase().includes(filters.content.toLowerCase()))) : true;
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
          <div className="flex gap-2">
            <Dialog open={isImportOpen} onOpenChange={(open) => {
              setImportOpen(open);
              if (!open) {
                setParsedJson(null);
                setValidationErrors([]);
              }
            }}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Upload className="mr-2 h-4 w-4" />
                  Import JSON
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Import Numerical Problem</DialogTitle>
                  <DialogDescription>
                    Upload a JSON file to pre-fill the numerical problem editor.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <Input type="file" accept=".json" onChange={handleFileChange} />
                  {validationErrors.length > 0 && (
                     <Card className="max-h-60 overflow-y-auto bg-destructive/10">
                        <CardHeader className="p-4">
                            <CardTitle className="text-sm font-medium text-destructive">Validation Failed</CardTitle>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 text-sm text-destructive">
                            <ul className="list-disc pl-5 space-y-1">
                                {validationErrors.map((err, i) => (
                                    <li key={i}><span className="font-semibold">{err.path.join('.')}</span>: {err.message}</li>
                                ))}
                            </ul>
                        </CardContent>
                     </Card>
                  )}
                  {parsedJson && (
                    <Card className="bg-green-500/10 border-green-500">
                        <CardHeader className="p-4">
                            <CardTitle className="text-sm font-medium text-green-700">Validation Successful</CardTitle>
                            <CardDescription className="text-xs text-green-600">Problem ready to be opened in editor.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-4 pt-0 text-sm space-y-1">
                            <p><span className="font-semibold">Title:</span> {parsedJson.title}</p>
                            <p><span className="font-semibold">Unit:</span> {parsedJson.unit}</p>
                            <p><span className="font-semibold">Steps:</span> {parsedJson.steps.length}</p>
                        </CardContent>
                    </Card>
                  )}
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleImport} disabled={!parsedJson}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Open Editor with Prefill
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button onClick={() => router.push('/admin/numericals/new')}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Numerical Problem
            </Button>
          </div>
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
                   placeholder="Filter by title or content..." 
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

    