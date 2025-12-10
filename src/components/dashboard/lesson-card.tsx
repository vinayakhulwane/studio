import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Lesson } from '@/lib/types';
import { Badge } from '../ui/badge';
import { ArrowRight } from 'lucide-react';

type LessonCardProps = {
  lesson: Lesson;
  isCompleted?: boolean;
};

export default function LessonCard({ lesson, isCompleted = false }: LessonCardProps) {
  const placeholder = PlaceHolderImages.find(p => p.id === lesson.imageId);
  const imageUrl = placeholder?.imageUrl || "https://picsum.photos/seed/placeholder/600/400";
  const imageHint = placeholder?.imageHint || "education learning";

  return (
    <Card className="flex flex-col">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={imageUrl}
            alt={lesson.title}
            fill
            className="object-cover rounded-t-lg"
            data-ai-hint={imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <Badge variant="outline" className="mb-2">{lesson.topic}</Badge>
        <CardTitle className="font-headline text-lg leading-tight">{lesson.title}</CardTitle>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        {isCompleted ? (
          <Button asChild className="w-full" variant="secondary">
            <Link href={`/lessons/${lesson.id}/summary`}>View Summary <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        ) : (
          <Button asChild className="w-full">
            <Link href={`/lessons/${lesson.id}`}>Start Lesson <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
