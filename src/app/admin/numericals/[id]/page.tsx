'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/contexts/user-context';
import { numericalProblems } from '@/lib/numericals-data';
import type { NumericalProblem, NumericalProblemStep, GivenData } from '@/lib/types';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

import DashboardLayout from '@/components/dashboard/dashboard-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Info, PlusCircle, Trash2, GripVertical, Book, Printer, Monitor, Smartphone, AlertTriangle, CheckCircle, BrainCircuit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Placeholder Step Card for Drag-and-Drop
const StepCard = ({ step, index, moveStep }: { step: NumericalProblemStep, index: number, moveStep: (dragIndex: number, hoverIndex: number) => void }) => {
  // This is a simplified D&D implementation. A real one would use useDrag and useDrop from react-dnd.
  return (
    <Card className="flex items-center justify-between p-3">
      <div className="flex items-center gap-3">
        <GripVertical className="h-5 w-5 text-muted-foreground cursor-move" />
        <div>
          <p className="font-medium">{step.title || `Step ${index + 1}`}</p>
          <Badge variant="outline" className="mt-1">{step.type}</Badge>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8"><Trash2 className="h-4 w-4" /></Button>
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

  const [problem, setProblem] = useState<Partial<NumericalProblem>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (id === 'new') {
      setProblem({
        title: '',
        unit: '',
        difficulty: 'Medium',
        language: 'English',
        protected: false,
        allowBackNavigation: true,
        steps: [],
        givenData: [],
      });
      setIsLoading(false);
    } else if (id) {
      const existingProblem = numericalProblems.find(p => p.id === id);
      if (existingProblem) {
        setProblem(existingProblem);
      } else {
        toast({ variant: 'destructive', title: 'Error', description: 'Problem not found.' });
        router.push('/admin/numericals');
      }
      setIsLoading(false);
    }
  }, [id, router, toast]);
  
  const handleSave = async (publish = false) => {
    setIsSaving(true);
    // Stubbed server action
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    toast({
      title: publish ? 'Problem Published' : 'Draft Saved',
      description: `The problem "${problem.title}" has been saved.`,
    });
    setIsSaving(false);
    if (id === 'new') {
        router.push('/admin/numericals');
    }
  };
  
  const moveStep = () => {}; // Placeholder for D&D logic

  if (isLoading) return <DashboardLayout><div>Loading...</div></DashboardLayout>;

  return (
    <DndProvider backend={HTML5Backend}>
    <DashboardLayout>
      <main className="flex-1 p-4 md:p-6">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-headline text-3xl font-bold tracking-tighter">
            {id === 'new' ? 'Create Numerical Problem' : 'Edit Numerical Problem'}
          </h1>
           <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push('/admin/numericals')}>Cancel</Button>
            <Button onClick={() => handleSave(false)} disabled={isSaving}>
              {isSaving ? 'Saving...' : 'Save Draft'}
            </Button>
             <Button onClick={() => handleSave(true)} disabled={isSaving || !problem.steps || problem.steps.length === 0}>
               {isSaving ? 'Publishing...' : 'Publish'}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column - Editor */}
          <div className="col-span-1 lg:col-span-2 flex flex-col gap-6">
            {/* A. Metadata Card */}
            <Card>
              <CardHeader><CardTitle>A. Metadata</CardTitle></CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <Label htmlFor="title">Problem Title</Label>
                  <Input id="title" value={problem.title || ''} onChange={e => setProblem(p => ({...p, title: e.target.value}))} />
                </div>
                <div>
                  <Label htmlFor="unit">Unit / Chapter</Label>
                  <Input id="unit" value={problem.unit || ''} onChange={e => setProblem(p => ({...p, unit: e.target.value}))}/>
                </div>
                <div>
                  <Label htmlFor="difficulty">Difficulty</Label>
                  <Select value={problem.difficulty} onValueChange={v => setProblem(p => ({...p, difficulty: v as any}))}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <Label>Language</Label>
                  <Select value={problem.language} onValueChange={v => setProblem(p => ({...p, language: v as any}))}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                    <Label>Options</Label>
                    <div className="flex items-center space-x-2">
                        <Switch id="protected" checked={problem.protected} onCheckedChange={c => setProblem(p => ({...p, protected: c}))} disabled={user?.role !== 'superadmin'} />
                        <Label htmlFor="protected">Protected</Label>
                        <TooltipProvider>
                            <Tooltip>
                                <TooltipTrigger><Info className="h-4 w-4 text-muted-foreground" /></TooltipTrigger>
                                <TooltipContent><p>If protected, only superadmins can edit or delete.</p></TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    </div>
                     <div className="flex items-center space-x-2">
                        <Switch id="allowBackNavigation" checked={problem.allowBackNavigation} onCheckedChange={c => setProblem(p => ({...p, allowBackNavigation: c}))} />
                        <Label htmlFor="allowBackNavigation">Allow Back Navigation</Label>
                    </div>
                </div>
              </CardContent>
            </Card>
            
            {/* B. Given Data Builder */}
            <Card>
              <CardHeader><CardTitle>B. Given Data</CardTitle></CardHeader>
              <CardContent>
                 <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-2 font-medium text-sm text-muted-foreground px-2">
                        <span>Symbol</span>
                        <span>Meaning</span>
                        <span>Value</span>
                        <span>Unit</span>
                    </div>
                    {problem.givenData?.map((data, index) => (
                        <div key={index} className="grid grid-cols-4 gap-2 items-center">
                            <Input value={data.symbol} />
                            <Input value={data.meaning} />
                            <Input value={data.value} />
                            <Input value={data.unit} />
                        </div>
                    ))}
                 </div>
                 <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm"><PlusCircle className="mr-2 h-4 w-4" /> Add Row</Button>
                    <Button variant="outline" size="sm" onClick={() => toast({ title: "Not implemented in Step-5" })}><BrainCircuit className="mr-2 h-4 w-4" /> Auto-Extract</Button>
                 </div>
              </CardContent>
            </Card>

            {/* C. Step Builder */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>C. Steps</CardTitle>
                <Button variant="outline" size="sm"><PlusCircle className="mr-2 h-4 w-4"/> Add Step</Button>
              </CardHeader>
              <CardContent className="space-y-3">
                {problem.steps?.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No steps yet. Click "Add Step" to begin.</p>}
                {problem.steps?.map((step, index) => (
                   <StepCard key={step.id} index={index} step={step} moveStep={moveStep} />
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Preview & Utilities */}
          <div className="col-span-1 flex flex-col gap-6">
            <Card>
              <CardHeader><CardTitle>E. Live Preview</CardTitle></CardHeader>
              <CardContent>
                <Tabs defaultValue="student">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="student"><Monitor className="mr-2"/>Student</TabsTrigger>
                    <TabsTrigger value="teacher"><Book className="mr-2"/>Teacher</TabsTrigger>
                    <TabsTrigger value="printable"><Printer className="mr-2"/>Print</TabsTrigger>
                  </TabsList>
                  <TabsContent value="student" className="mt-4 p-4 border rounded-md min-h-[200px]">
                    <h3 className="font-bold text-lg">{problem.title || 'Problem Title'}</h3>
                    <p className="text-sm text-muted-foreground">{problem.unit || 'Unit Name'}</p>
                    <hr className="my-4" />
                    <p className="text-sm text-muted-foreground">Student preview not fully implemented in this step.</p>
                  </TabsContent>
                  <TabsContent value="teacher" className="mt-4 p-4 border rounded-md min-h-[200px]">
                     <p className="text-sm text-muted-foreground">Teacher preview not implemented yet.</p>
                  </TabsContent>
                   <TabsContent value="printable" className="mt-4 p-4 border rounded-md min-h-[200px]">
                     <p className="text-sm text-muted-foreground">Printable preview not implemented yet.</p>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
            
             <Card>
                <CardHeader><CardTitle>F. Utilities</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                   <div>
                        <Label>Validation</Label>
                        <div className="flex items-center gap-2 text-sm mt-1">
                           <AlertTriangle className="h-4 w-4 text-orange-500" />
                           <span>Not validated yet</span>
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Button variant="outline" onClick={() => toast({ title: "Not implemented in Step-5" })}>Import JSON</Button>
                        <Button variant="outline" onClick={() => toast({ title: "Not implemented in Step-5" })}>Export JSON</Button>
                         <Button variant="outline" onClick={() => toast({ title: "Not implemented in Step-5" })}>View Version History</Button>
                    </div>
                </CardContent>
             </Card>
          </div>
        </div>
      </main>
    </DashboardLayout>
    </DndProvider>
  );
}
