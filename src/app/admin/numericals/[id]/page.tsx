'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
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
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/contexts/user-context';
import { numericalProblems } from '@/lib/numericals-data';
import type {
  NumericalProblem,
  NumericalProblemStep,
  GivenData,
} from '@/lib/types';
import { NumericalProblemSchema, type NumericalProblemFormValues } from '@/lib/validators';
import { createNumerical, updateNumerical } from '../actions';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

// This is a simplified D&D implementation placeholder.
const StepCard = ({
  step,
  index,
}: {
  step: NumericalProblemStep;
  index: number;
  moveStep: (dragIndex: number, hoverIndex: number) => void;
}) => {
  return (
    <Card className="flex items-center justify-between p-3">
      <div className="flex items-center gap-3">
        <GripVertical className="h-5 w-5 cursor-move text-muted-foreground" />
        <div>
          <p className="font-medium">{step.title || `Step ${index + 1}`}</p>
          <Badge variant="outline" className="mt-1">
            {step.type}
          </Badge>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
};

export default function NumericalEditorPage() {
  const { user } = useUser();
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const { id } = params;

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const form = useForm<NumericalProblemFormValues>({
    resolver: zodResolver(NumericalProblemSchema),
    defaultValues: {
      title: '',
      unit: '',
      difficulty: 'Medium',
      language: 'English',
      protected: false,
      allowBackNavigation: true,
      steps: [],
      givenData: [],
      status: 'Draft',
    },
    mode: 'onChange',
  });

  const { fields: givenDataFields, append: appendGivenData, remove: removeGivenData } = useFieldArray({
    control: form.control,
    name: 'givenData',
  });

  const { fields: stepsFields, append: appendStep, remove: removeStep, move: moveStep } = useFieldArray({
      control: form.control,
      name: 'steps',
  });

  useEffect(() => {
    if (id === 'new') {
      form.reset({
        title: '',
        unit: '',
        difficulty: 'Medium',
        language: 'English',
        protected: false,
        allowBackNavigation: true,
        steps: [],
        givenData: [],
        status: 'Draft',
        ownerId: user?.id,
      });
      setIsLoading(false);
    } else if (typeof id === 'string') {
      const existingProblem = numericalProblems.find((p) => p.id === id);
      if (existingProblem) {
        form.reset(existingProblem);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Problem not found.',
        });
        router.push('/admin/numericals');
      }
      setIsLoading(false);
    }
  }, [id, router, toast, form, user?.id]);
  
  const handleSave = async (values: NumericalProblemFormValues, publish = false) => {
    setIsSaving(true);
    
    const problemData = {
        ...values,
        status: publish ? 'Published' : values.status,
    };
    
    const formData = new FormData();
    formData.append('problemData', JSON.stringify(problemData));
    
    let result;
    if (id === 'new') {
        result = await createNumerical(formData);
    } else {
        result = await updateNumerical(id as string, formData);
    }

    setIsSaving(false);
    
    if (result.success && result.problem) {
        toast({
            title: publish ? 'Problem Published' : 'Draft Saved',
            description: `The problem "${result.problem.title}" has been saved.`,
        });
        if (id === 'new') {
            router.push(`/admin/numericals/${result.problem.id}`);
        }
        form.reset(result.problem); // Resync form with saved data
    } else {
         toast({
            variant: 'destructive',
            title: 'Save Failed',
            description: result.errors ? JSON.stringify(result.errors.form) : 'An unknown error occurred.',
        });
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
    });
  };


  if (isLoading)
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
          <main className="flex-1 p-4 md:p-6">
            <div className="flex items-center justify-between mb-6">
              <h1 className="font-headline text-3xl font-bold tracking-tighter">
                {id === 'new'
                  ? 'Create Numerical Problem'
                  : 'Edit Numerical Problem'}
              </h1>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => router.push('/admin/numericals')}
                  type="button"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Draft'}
                </Button>
                <Button onClick={onPublish} type="button" disabled={isSaving || (form.watch('steps')?.length || 0) === 0}>
                  {isSaving ? 'Publishing...' : 'Publish'}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              {/* Left Column - Editor */}
              <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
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
                    <div>
                       <FormField
                        control={form.control}
                        name="unit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Unit / Chapter</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Mechanics" {...field} />
                            </FormControl>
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
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                             <div className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 font-medium text-sm text-muted-foreground px-1">
                                <span>Symbol</span>
                                <span>Meaning</span>
                                <span>Value</span>
                                <span>Unit</span>
                            </div>
                        )}
                        {givenDataFields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-[1fr_1fr_1fr_1fr_auto] gap-2 items-start">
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
                                            <FormControl><Input placeholder="e.g., 1400" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name={`givenData.${index}.unit`}
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="e.g., N" {...field} /></FormControl>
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
                    <CardTitle>C. Steps</CardTitle>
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
                        step={step}
                        moveStep={moveStep}
                      />
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Preview & Utilities */}
              <div className="col-span-1 flex flex-col gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>E. Live Preview</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Tabs defaultValue="student">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="student">
                          <Monitor className="mr-2 h-4 w-4" />
                          Student
                        </TabsTrigger>
                        <TabsTrigger value="teacher">
                          <Book className="mr-2 h-4 w-4" />
                          Teacher
                        </TabsTrigger>
                        <TabsTrigger value="printable">
                          <Printer className="mr-2 h-4 w-4" />
                          Print
                        </TabsTrigger>
                      </TabsList>
                      <TabsContent
                        value="student"
                        className="mt-4 min-h-[200px] rounded-md border p-4"
                      >
                        <h3 className="font-bold text-lg">
                          {form.watch('title') || 'Problem Title'}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {form.watch('unit') || 'Unit Name'}
                        </p>
                        <hr className="my-4" />
                        <p className="text-sm text-muted-foreground">
                          Student preview not fully implemented in this step.
                        </p>
                      </TabsContent>
                      <TabsContent
                        value="teacher"
                        className="mt-4 min-h-[200px] rounded-md border p-4"
                      >
                        <p className="text-sm text-muted-foreground">
                          Teacher preview not implemented yet.
                        </p>
                      </TabsContent>
                      <TabsContent
                        value="printable"
                        className="mt-4 min-h-[200px] rounded-md border p-4"
                      >
                        <p className="text-sm text-muted-foreground">
                          Printable preview not implemented yet.
                        </p>
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>F. Utilities</CardTitle>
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
                        onClick={() =>
                          toast({ title: 'Not implemented in this step' })
                        }
                      >
                        Import JSON
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          toast({ title: 'Not implemented in this step' })
                        }
                      >
                        Export JSON
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          toast({ title: 'Not implemented in this step' })
                        }
                      >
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
      </DashboardLayout>
    </DndProvider>
  );
}
