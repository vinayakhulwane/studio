export type User = {
  id: string;
  email: string;
  name: string;
  role: 'superadmin' | 'admin' | 'instructor' | 'student';
  active: boolean;
  createdAt: string;
  password?: string;
};

export type Step = {
  stepId: string;
  type: 'info' | 'numeric_input' | 'multi_numeric_input' | 'open_text';
  title: string;
  content: string;
  // Further step-specific properties would be defined here
};

export type Lesson = {
  id: string;
  title: string;
  topic: string;
  ownerId: string;
  protected: boolean;
  allowBackNavigation: boolean;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  steps: Step[];
  imageId: string;
};

export type LessonResult = {
  userId: string;
  lessonId: string;
  score: number;
  totalTime: number; // in seconds
  perStepDetails: {
    stepId: string;
    attempts: number;
    time: number; // in seconds
    correct: boolean;
  }[];
  finalAnswers: Record<string, any>;
};
