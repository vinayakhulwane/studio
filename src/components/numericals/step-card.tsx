
'use client';

import React, { useRef } from 'react';
import { useDrag, useDrop, type XYCoord } from 'react-dnd';
import { GripVertical, Trash2, Edit, Copy } from 'lucide-react';
import { useFormContext, Controller } from 'react-hook-form';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

import type { NumericalProblemStep } from '@/lib/types';

interface StepCardProps {
  index: number;
  step: NumericalProblemStep;
  moveStep: (dragIndex: number, hoverIndex: number) => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

const ItemTypes = {
  STEP: 'step',
};

export default function StepCard({ id, step, index, moveStep, onDelete, onDuplicate }: StepCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { control } = useFormContext();

  const [{ handlerId }, drop] = useDrop({
    accept: ItemTypes.STEP,
    collect(monitor) {
      return {
        handlerId: monitor.getHandlerId(),
      };
    },
    hover(item: { index: number }, monitor) {
      if (!ref.current) {
        return;
      }
      const dragIndex = item.index;
      const hoverIndex = index;

      if (dragIndex === hoverIndex) {
        return;
      }

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      const hoverClientY = (clientOffset as XYCoord).y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) {
        return;
      }
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) {
        return;
      }

      moveStep(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  const [{ isDragging }, drag, preview] = useDrag({
    type: ItemTypes.STEP,
    item: () => ({ id: step.id, index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0 : 1;
  preview(drop(ref));

  return (
    <div ref={ref} style={{ opacity }} data-handler-id={handlerId}>
      <Card className="relative group/step-card">
        <div ref={drag} className="absolute left-2 top-1/2 -translate-y-1/2 cursor-move p-2 text-muted-foreground hover:text-foreground">
            <GripVertical className="h-5 w-5" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between pl-12 pr-4 py-3">
            <FormField
                control={control}
                name={`steps.${index}.title`}
                render={({ field }) => (
                    <FormItem className="w-full">
                    <FormControl>
                        <Input
                        placeholder="Step Title"
                        {...field}
                        className="text-base font-medium border-none shadow-none p-0 focus-visible:ring-0"
                        />
                    </FormControl>
                    <FormMessage className="ml-2" />
                    </FormItem>
                )}
            />
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="hidden sm:inline-flex">{step.type.replace(/_/g, ' ')}</Badge>
             <div className="flex items-center gap-1 opacity-0 group-hover/step-card:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" onClick={onDuplicate}>
                    <Copy className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon">
                    <Edit className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onDelete}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
             </div>
          </div>
        </CardHeader>
        <CardContent className="pl-12 pr-4 pb-4 space-y-4">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                    control={control}
                    name={`steps.${index}.type`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Step Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select step type" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            <SelectItem value="info">Info</SelectItem>
                            <SelectItem value="numeric_input">Numeric Input</SelectItem>
                            <SelectItem value="multi_numeric_input">Multi-Numeric Input</SelectItem>
                             <SelectItem value="formula">Formula</SelectItem>
                            <SelectItem value="conceptual_question">Conceptual Question</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={control}
                    name={`steps.${index}.points`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Points</FormLabel>
                        <FormControl>
                            <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10) || 0)} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
             </div>
        </CardContent>
      </Card>
    </div>
  );
}
