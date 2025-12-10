
'use client';

import React, { useRef } from 'react';
import { useDrag, useDrop, type XYCoord } from 'react-dnd';
import { GripVertical, Trash2 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { NumericalProblemStep } from '@/lib/types';

interface StepCardProps {
  id: string;
  step: NumericalProblemStep;
  index: number;
  moveStep: (dragIndex: number, hoverIndex: number) => void;
  onDelete: () => void;
}

const ItemTypes = {
  STEP: 'step',
};

export default function StepCard({ id, step, index, moveStep, onDelete }: StepCardProps) {
  const ref = useRef<HTMLDivElement>(null);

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
    item: () => ({ id, index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const opacity = isDragging ? 0 : 1;
  preview(drop(ref));

  return (
    <div ref={ref} style={{ opacity }} data-handler-id={handlerId}>
      <Card className="relative">
        <div ref={drag} className="absolute left-2 top-1/2 -translate-y-1/2 cursor-move p-2">
            <GripVertical className="h-5 w-5 text-muted-foreground" />
        </div>
        <CardHeader className="flex flex-row items-center justify-between pl-12">
          <CardTitle className="text-base font-medium">{step.title}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{step.type.replace(/_/g, ' ')}</Badge>
            <Button variant="ghost" size="icon" onClick={onDelete}>
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        </CardHeader>
      </Card>
    </div>
  );
}
