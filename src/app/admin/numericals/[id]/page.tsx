
'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, useFieldArray, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import dynamic from 'next/dynamic';
import {
  Info,
  PlusCircle,
  Trash2,
  GripVertical,
  Book,
  Printer,
  Monitor,
  AlertTriangle,
  BrainCircuit,
  CheckCircle,
  Copy,
  History,
  RotateCcw,
  FileDown,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/hooks/use-user';
import type {
  NumericalProblem,
  NumericalProblemStep,
  GivenData,
  NumericalProblemVersion,
} from '@/lib/types';
import { NumericalProblemSchema, type NumericalProblemFormValues } from '@/lib/validators';
import { updateNumerical, getProblemVersions } from '../actions';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Badge } from '@/components/ui/badge';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import LivePreviewPanel from '@/components/numericals/live-preview-panel';

const StepCard = dynamic(() => import('@/components/numericals/step-card'), { ssr: false });


export default function NumericalEditorPage() {
  const { user, numericals, updateNumerical: updateNumericalInContext, addNumerical, classes, subjects, units } = useUser();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { id } = params;
  
  const [problemData, setProblemData] = useState<NumericalProblemFormValues | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isVersionHistoryOpen, setVersionHistoryOpen] = useState(false);
  const [versions, setVersions] = useState<NumericalProblemVersion[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);

  const form = useForm<NumericalProblemFormValues>({
    resolver: zodResolver(NumericalProblemSchema),
    mode: 'onChange',
  });

  const watchedClassId = useWatch({ control: form.control, name: 'classId' });
  const watchedSubjectId = useWatch({ control: form.control, name: 'subjectId' });

  const availableSubjects = useMemo(() => {
    if (!watchedClassId) return [];
    return subjects.filter(s => s.classId === watchedClassId);
  }, [watchedClassId, subjects]);

  const availableUnits = useMemo(() => {
    if (!watchedSubjectId) return [];
    return units.filter(u => u.subjectId === watchedSubjectId);
  }, [watchedSubjectId, units]);

  useEffect(() => {
    const { subjectId, unitId } = form.getValues();
    if (subjectId && !availableSubjects.some(s => s.id === subjectId)) {
        form.setValue('subjectId', '', { shouldValidate: true });
        form.setValue('unitId', '', { shouldValidate: true });
    }
    if (unitId && !availableUnits.some(u => u.id === unitId)) {
        form.setValue('unitId', '', { shouldValidate: true });
    }
  }, [availableSubjects, availableUnits, form]);
  
  useEffect(() => {
    // Wait until user is loaded
    if (user === undefined) return;

    const problemId = id as string;

    if (problemId !== 'new') {
        const existingProblem = numericals.find((p) => p.id === problemId);
        if (existingProblem) {
            setProblemData(existingProblem);
        } else {
            toast({ variant: 'destructive', title: 'Error', description: 'Problem not found.' });
            router.push('/admin/numericals');
        }
    } else {
        // If user is not loaded yet, don't create a new problem
        if (!user) return;
        setProblemData({
            ownerId: user.id,
            title: '',
            classId: '',
            subjectId: '',
            unitId: '',
            difficulty: 'Medium',
            language: 'English',
            protected: false,
            allowBackNavigation: true,
            steps: [],
            givenData: [],
            status: 'Draft',
        });
    }
    setIsLoading(false);
  }, [id, user, router, toast, numericals]);

  useEffect(() => {
    if (problemData) {
      form.reset(problemData);
      form.trigger();
    }
  }, [problemData, form]);


  const { fields: givenDataFields, append: appendGivenData, remove: removeGivenData, move: moveGivenData } = useFieldArray({
    control: form.control,
    name: 'givenData',
  });

  const { fields: stepsFields, append: appendStep, remove: removeStep, move: moveStep, insert: insertStep } = useFieldArray({
      control: form.control,
      name: 'steps',
  });


  const handleSave = async (values: NumericalProblemFormValues, publish = false) => {
    if (!user) return;
    setIsSaving(true);
    
    const problemToSave: NumericalProblemFormValues = {
        ...values,
        status: publish ? 'Published' : values.status,
    };
    
    try {
        if (id === 'new') {
            const nextProblemCode = (Math.max(0, ...numericals.map(p => p.problemCode || 0))) + 1;
            const newProblem: NumericalProblem = {
                ...(problemToSave as Omit<NumericalProblem, 'id' | 'problemCode' | 'createdAt' | 'updatedAt'>),
                id: `num-${Date.now()}`,
                problemCode: nextProblemCode,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            addNumerical(newProblem);
            toast({
                title: publish ? 'Problem Published' : 'Draft Saved',
                description: `The problem "${newProblem.title}" has been created.`,
            });
            router.push(`/admin/numericals/${newProblem.id}`);
        } else {
            const result = await updateNumerical(id as string, problemToSave, user.id, numericals);
            if (result.success && result.problem) {
                updateNumericalInContext(result.problem.id, result.problem);
                setProblemData(result.problem);
                toast({
                    title: publish ? 'Problem Published' : 'Draft Saved',
                    description: `The problem "${result.problem.title}" has been updated.`,
                });
            } else {
                throw new Error(result.errors ? JSON.stringify(result.errors) : 'An unknown error occurred.');
            }
        }
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: error.message,
        });
    } finally {
        setIsSaving(false);
    }
  };

  const onSubmit = (values: NumericalProblemFormValues) => {
    handleSave(values, false);
  };
  
  const onPublish = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      handleSave(form.getValues(), true);
    } else {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'Please fix the errors before publishing.',
        });
    }
  };

  const handleAddStep = () => {
    appendStep({
        id: `step-${Date.now()}`,
        type: 'numeric_input',
        title: `New Step ${stepsFields.length + 1}`,
        question: '',
        hint: '',
        points: 1,
        correctAnswer: 0,
        tolerance: { type: 'absolute', value: 0.01 },
    });
  };

  const handleDuplicateStep = (index: number) => {
    const stepToDuplicate = form.getValues(`steps.${index}`);
    insertStep(index + 1, {
      ...stepToDuplicate,
      id: `step-${Date.now()}`,
      title: `${stepToDuplicate.title} (Copy)`,
    });
  };

  const moveStepCard = useCallback((dragIndex: number, hoverIndex: number) => {
    moveStep(dragIndex, hoverIndex);
  }, [moveStep]);

  const handleExportJson = () => {
    const data = form.getValues();
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = `${data.title.replace(/\s+/g, '_').toLowerCase() || 'numerical-problem'}.json`;
    link.click();
  };

  const handleExportPdf = () => {
    window.print();
  }

  const handleOpenVersionHistory = async () => {
    if (typeof id !== 'string' || id === 'new') {
        toast({ title: "Cannot view history for an unsaved problem."});
        return;
    }
    setIsVersionHistoryOpen(true);
    setIsLoadingVersions(true);
    try {
        const fetchedVersions = await getProblemVersions(id);
        setVersions(fetchedVersions);
    } catch(error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch version history.' });
    } finally {
        setIsLoadingVersions(false);
    }
  }

  const watchedEditorState = form.watch();

  if (isLoading || !problemData)
    return (
      <DashboardLayout>
        <div>Loading...</div>
      </DashboardLayout>
    );

  return (
    <DndProvider backend={HTML5Backend}>
      <DashboardLayout>
        <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <main className="flex-1 p-4 md:p-6 print:p-0">
            <div className="flex items-center justify-between mb-6 print:hidden">
              <h1 className="font-headline text-3xl font-bold tracking-tighter">
                {id === 'new'
                  ? 'Create Numerical Problem'
                  : `Edit Problem #${problemData.problemCode}`}
              </h1>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => router.push('/admin/numericals')}
                  type="button"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving || !form.formState.isDirty}>
                  {isSaving ? 'Saving...' : 'Save Draft'}
                </Button>
                <Button onClick={onPublish} type="button" disabled={isSaving || !form.formState.isValid || (form.watch('steps')?.length || 0) === 0}>
                  {isSaving ? 'Publishing...' : 'Publish'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Left Column - Editor */}
              <div className="col-span-1 lg:col-span-2 flex flex-col gap-6 print:hidden">
                {/* A. Metadata Card */}
                <Card>
                  <CardHeader>
                    <CardTitle>A. Metadata</CardTitle>
                    <CardDescription>High-level information about the problem.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Problem Title</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Simple Lifting Machine" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                     <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FormField
                            control={form.control}
                            name="classId"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Class</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select a class" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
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
                                <Select onValueChange={field.onChange} value={field.value} disabled={!watchedClassId || availableSubjects.length === 0}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select a subject" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {availableSubjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="unitId"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Unit</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value} disabled={!watchedSubjectId || availableUnits.length === 0}>
                                <FormControl>
                                    <SelectTrigger>
                                    <SelectValue placeholder="Select a unit" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    {availableUnits.map(u => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}
                                </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                    <div>
                       <FormField
                        control={form.control}
                        name="difficulty"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Difficulty</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                               <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select difficulty" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Easy">Easy</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="Hard">Hard</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <FormField
                        control={form.control}
                        name="language"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Language</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                               <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select language" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="English">English</SelectItem>
                                <SelectItem value="Hindi">Hindi</SelectItem>
                                <SelectItem value="Both">Both</SelectItem>
                              </SelectContent>
                            </Select>
                             <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="flex flex-col gap-4">
                      <Label>Options</Label>
                      <FormField
                        control={form.control}
                        name="protected"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Protected</FormLabel>
                                <FormDescription className="text-xs">
                                  If protected, only superadmins can edit or delete.
                                </FormDescription>
                            </div>
                            <FormControl>
                                 <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                            <div className={user?.role !== 'superadmin' ? 'cursor-not-allowed' : ''}>
                                                <Switch
                                                    checked={field.value}
                                                    onCheckedChange={field.onChange}
                                                    disabled={user?.role !== 'superadmin'}
                                                />
                                            </div>
                                        </TooltipTrigger>
                                        {user?.role !== 'superadmin' && (
                                            <TooltipContent>
                                                <p>Only superadmins can change this setting.</p>
                                            </TooltipContent>
                                        )}
                                    </Tooltip>
                                </TooltipProvider>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                       <FormField
                        control={form.control}
                        name="allowBackNavigation"
                        render={({ field }) => (
                           <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                            <div className="space-y-0.5">
                                <FormLabel>Allow Back Navigation</FormLabel>
                                <FormDescription className="text-xs">
                                  Can users go back to previous steps?
                                </FormDescription>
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
                    </div>
                  </CardContent>
                </Card>

                {/* B. Given Data Builder */}
                <Card>
                    <CardHeader>
                        <CardTitle>B. Given Data</CardTitle>
                         <CardDescription>Define the known values for this problem.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                        {givenDataFields.length > 0 && (
                             <div className="grid grid-cols-[auto_1fr_1fr_1fr_1fr_auto] gap-2 font-medium text-sm text-muted-foreground px-1 items-center">
                                <span className="w-8"></span>
                                <span>Symbol</span>
                                <span>Meaning</span>
                                <span>Value</span>
                                <span>Unit</span>
                                <span className="w-8"></span>
                            </div>
                        )}
                        {givenDataFields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-[auto_1fr_1fr_1fr_1fr_auto] gap-2 items-start">
                                <TooltipProvider>
                                    <Tooltip>
                                        <TooltipTrigger asChild>
                                           <Button type="button" variant="ghost" size="icon" className="cursor-grab">
                                              <GripVertical className="h-4 w-4" />
                                          </Button>
                                        </TooltipTrigger>
                                        <TooltipContent>
                                            <p>Drag to reorder</p>
                                        </TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>

                                <FormField
                                    control={form.control}
                                    name={`givenData.${index}.symbol`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="e.g., W" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`givenData.${index}.meaning`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="e.g., Load" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                               <FormField
                                    control={form.control}
                                    name={`givenData.${index}.value`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="e.g., 1400" {...field} value={field.value || ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`givenData.${index}.unit`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="e.g., N" {...field} value={field.value || ''} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="button" variant="ghost" size="icon" onClick={() => removeGivenData(index)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        ))}
                        </div>
                         {givenDataFields.length === 0 && (
                            <div className="text-center text-sm text-muted-foreground py-4">
                                No given data yet. Add the first symbol to begin.
                            </div>
                        )}
                        <div className="mt-4 flex gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => appendGivenData({ id: `gd-${Date.now()}`, symbol: '', meaning: '', value: '', unit: '' })}
                        >
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Row
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                            toast({ title: 'Not implemented in this step' })
                            }
                        >
                            <BrainCircuit className="mr-2 h-4 w-4" /> Auto-Extract
                        </Button>
                        </div>
                    </CardContent>
                </Card>

                {/* C. Step Builder */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle>C. Steps</CardTitle>
                        <CardDescription>Build the problem step-by-step.</CardDescription>
                    </div>
                    <Button variant="outline" size="sm" type="button" onClick={handleAddStep}>
                      <PlusCircle className="mr-2 h-4 w-4" /> Add Step
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {stepsFields.length === 0 && (
                      <p className="text-center text-sm text-muted-foreground py-4">
                        No steps yet. Click "Add Step" to begin.
                      </p>
                    )}
                    {stepsFields.map((step, index) => (
                      <StepCard
                        key={step.id}
                        index={index}
                        step={step as NumericalProblemStep}
                        moveStep={moveStepCard}
                        onDelete={() => removeStep(index)}
                        onDuplicate={() => handleDuplicateStep(index)}
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Preview & Utilities */}
              <div className="col-span-1 lg:col-span-2 lg:col-start-2 xl:col-span-1 xl:col-start-3 flex flex-col gap-6 sticky top-6">
                <LivePreviewPanel editorState={watchedEditorState} />

                <Card className="print:hidden">
                  <CardHeader>
                    <CardTitle>Utilities</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label>Validation Status</Label>
                       <div className={`flex items-center gap-2 text-sm mt-1 ${form.formState.isValid ? 'text-green-600' : 'text-orange-600'}`}>
                           {form.formState.isValid ? <CheckCircle className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
                           <span>{form.formState.isValid ? 'Validated' : Object.keys(form.formState.errors).length > 0 ? `${Object.keys(form.formState.errors).length} error(s)` : 'Not validated'}</span>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleExportJson}
                      >
                        <FileDown className="mr-2 h-4 w-4" />
                        Export JSON
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleExportPdf}
                      >
                        <FileDown className="mr-2 h-4 w-4" />
                        Export PDF
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={handleOpenVersionHistory}
                      >
                        <History className="mr-2 h-4 w-4" />
                        View Version History
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </main>
        </form>
        </Form>
        <Dialog open={isVersionHistoryOpen} onOpenChange={setVersionHistoryOpen}>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Version History</DialogTitle>
                    <DialogDescription>
                        Review and restore previous versions of this problem.
                    </DialogDescription>
                </DialogHeader>
                {isLoadingVersions ? (
                    <p>Loading versions...</p>
                ) : versions.length > 0 ? (
                    <div className="max-h-[60vh] overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Version</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Editor</TableHead>
                                    <TableHead>Summary</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {versions.map(version => (
                                    <TableRow key={version.id}>
                                        <TableCell><Badge>v{version.versionNumber}</Badge></TableCell>
                                        <TableCell>{new Date(version.createdAt).toLocaleString()}</TableCell>
                                        <TableCell>{version.editorId}</TableCell>
                                        <TableCell>{version.changeSummary}</TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="outline" size="sm" onClick={() => toast({ title: 'Not implemented' })}>
                                                <RotateCcw className="mr-2 h-4 w-4" />
                                                Restore
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    <p>No version history found for this problem.</p>
                )}
            </DialogContent>
        </Dialog>
      </DashboardLayout>
    </DndProvider>
  );
}
