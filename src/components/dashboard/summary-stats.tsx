'use client';

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, ResponsiveContainer } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import type { LessonResult } from '@/lib/types';

type SummaryStatsProps = {
  result: LessonResult;
};

const chartConfig = {
  attempts: {
    label: 'Attempts',
    color: 'hsl(var(--primary))',
  },
};

export default function SummaryStats({ result }: SummaryStatsProps) {
  const chartData = result.perStepDetails.map((step, index) => ({
    name: `Step ${index + 1}`,
    attempts: step.attempts,
  }));

  const difficultSteps = result.perStepDetails
    .map((step, index) => ({ ...step, index }))
    .filter((step) => !step.correct || step.attempts > 1)
    .sort((a, b) => b.attempts - a.attempts);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Attempts per Step</CardTitle>
          <CardDescription>
            This chart shows how many attempts you took for each step.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <ResponsiveContainer>
              <BarChart data={chartData} margin={{ top: 20, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <YAxis allowDecimals={false} />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar dataKey="attempts" fill="var(--color-attempts)" radius={4} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Areas for Improvement</CardTitle>
          <CardDescription>
            You had some trouble with these steps. Review them to improve.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {difficultSteps.length > 0 ? (
            <ul className="space-y-3">
              {difficultSteps.slice(0, 4).map((step) => (
                <li key={step.stepId} className="flex items-center justify-between">
                  <span className="font-medium">Step {step.index + 1}</span>
                  <span className="text-sm text-muted-foreground">
                    {step.attempts} attempts
                  </span>
                </li>
              ))}
            </ul>
          ) : (
             <p className="text-sm text-muted-foreground">Great job! No specific areas for improvement noted.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
