
'use client';

import { Book, Monitor, Printer } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { NumericalProblemFormValues } from '@/lib/validators';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

type LivePreviewPanelProps = {
  editorState: NumericalProblemFormValues;
};

export default function LivePreviewPanel({ editorState }: LivePreviewPanelProps) {
  const { title, unit, givenData, steps } = editorState;

  return (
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
          <TabsContent value="student" className="mt-4 min-h-[200px] rounded-md border p-4">
            <h3 className="font-headline text-xl font-bold">
              {title || 'Problem Title'}
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              {unit || 'Unit Name'}
            </p>
            
            {givenData && givenData.length > 0 && (
                <>
                    <h4 className="font-semibold mt-6 mb-2 text-sm">Given Data:</h4>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Symbol</TableHead>
                                <TableHead>Meaning</TableHead>
                                <TableHead>Value</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {givenData.map(data => (
                                <TableRow key={data.id}>
                                    <TableCell className="font-mono">{data.symbol || '-'}</TableCell>
                                    <TableCell>{data.meaning || '-'}</TableCell>
                                    <TableCell>{data.value ? `${data.value} ${data.unit || ''}`.trim() : '-'}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </>
            )}

            <h4 className="font-semibold mt-6 mb-2 text-sm">Steps:</h4>
            {steps && steps.length > 0 ? (
                <ol className="list-decimal list-inside space-y-4">
                    {steps.map((step, index) => (
                        <li key={step.id}>
                            <span className="font-medium">{step.title}</span>
                             <p className="text-sm text-muted-foreground ml-2">{step.question}</p>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="text-sm text-muted-foreground">No steps defined yet.</p>
            )}
            
          </TabsContent>
          <TabsContent value="teacher" className="mt-4 min-h-[200px] rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
              Teacher preview not implemented yet.
            </p>
          </TabsContent>
          <TabsContent value="printable" className="mt-4 min-h-[200px] rounded-md border p-4">
            <p className="text-sm text-muted-foreground">
              Printable preview not implemented yet.
            </p>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
