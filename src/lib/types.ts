

export type User = {
  id: string;
  email: string;
  name: string;
  mobileNo?: string;
  role: 'superadmin' | 'admin' | 'instructor' | 'student';
  active: boolean;
  createdAt: string;
  password?: string;
  permissions?: ('lesson_editor')[];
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
  numericalProblemIds?: string[];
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

// Numerical Problem Types

export type GivenData = {
  id: string;
  symbol: string;
  meaning: string;
  value: string;
  unit: string;
};

export type NumericalProblemStep = {
  id: string;
  type: 'info' | 'numeric_input' | 'multi_numeric_input' | 'formula' | 'conceptual_question';
  title: string;
  question: string;
  hint: string;
  points: number;
  lockNextUntilCorrect?: boolean;
  // Type-specific fields
  correctAnswer?: number;
  tolerance?: { type: 'absolute' | 'percentage'; value: number };
  expectedDecimalPlaces?: number;
  fields?: { key: string; label: string; correctAnswer: number; tolerance: { type: 'absolute' | 'percentage'; value: number }; }[];
  equation?: string;
  expectedKeywords?: string[];
};

export type NumericalProblem = {
  id: string;
  problemCode: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  language: 'English' | 'Hindi' | 'Both';
  protected: boolean;
  allowBackNavigation: boolean;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  status: 'Draft' | 'Published' | 'Protected';
  steps: NumericalProblemStep[];
  givenData: GivenData[];
  classId: string;
  subjectId: string;
  unitId: string;
};

export type NumericalProblemVersion = {
  id: string;
  numericalId: string;
  versionNumber: number;
  data: NumericalProblem;
  editorId: string;
  createdAt: string;
  changeSummary: string;
};

export type Class = {
  id: string;
  name: string;
};

export type Subject = {
  id: string;
  name: string;
  classId: string;
};

export type Unit = {
  id: string;
  name: string;
  subjectId: string;
};

export type ProblemCategory = {
  id: string;
  name: string;
  unitId: string;
  numericalProblemIds: string[];
};

export type Enrollment = {
    id: string;
    userId: string;
    subjectId: string;
    enrollmentDate: string;
}
