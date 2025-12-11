

import type { User, Lesson, LessonResult, Class, Subject, Unit, ProblemCategory, Enrollment } from './types';

export const users: User[] = [
  {
    id: 'user-1',
    email: 'student@ingenilearn.com',
    name: 'Alex Doe',
    mobileNo: '9876543210',
    role: 'student',
    password: 'password123',
    active: true,
    createdAt: '2023-01-15T09:30:00Z',
  },
  {
    id: 'user-2',
    email: 'admin@gmail.com',
    name: 'Admin User',
    mobileNo: '9876543211',
    role: 'admin',
    password: '123456',
    active: true,
    createdAt: '2023-01-10T08:00:00Z',
  },
  {
    id: 'user-3',
    email: 'superadmin@gmail.com',
    name: 'Super Admin',
    mobileNo: '9876543212',
    role: 'superadmin',
    password: '123456',
    active: true,
    createdAt: '2023-01-09T08:00:00Z',
  },
   {
    id: 'user-4',
    email: 'student2@example.com',
    name: 'Jane Smith',
    mobileNo: '9876543213',
    role: 'student',
    password: 'password123',
    active: true,
    createdAt: '2023-02-20T11:00:00Z',
  },
];

export const lessons: Lesson[] = [
  {
    id: 'lesson-1',
    title: 'Introduction to Simple Machines',
    topic: 'Mechanical Engineering',
    ownerId: 'user-2',
    protected: true,
    allowBackNavigation: true,
    published: true,
    createdAt: '2023-02-01T10:00:00Z',
    updatedAt: '2023-02-05T14:20:00Z',
    imageId: 'lesson-img-1',
    steps: [
      { stepId: 'step-1', type: 'info', title: 'What is a Lever?', content: 'A lever is a simple machine...' },
      { stepId: 'step-2', type: 'numeric_input', title: 'Calculate Mechanical Advantage', content: '...' },
      { stepId: 'step-3', type: 'numeric_input', title: 'Problem 1', content: '...' },
      { stepId: 'step-4', type: 'info', title: 'Summary', content: '...' },
    ],
  },
  {
    id: 'lesson-2',
    title: "Ohm's Law and Basic Circuits",
    topic: 'Electrical Engineering',
    ownerId: 'user-2',
    protected: false,
    allowBackNavigation: true,
    published: true,
    createdAt: '2023-03-10T11:00:00Z',
    updatedAt: '2023-03-12T16:30:00Z',
    imageId: 'lesson-img-2',
    steps: [
       { stepId: 'step-1', type: 'info', title: 'Introduction', content: '...' },
    ],
  },
  {
    id: 'lesson-3',
    title: 'First Law of Thermodynamics',
    topic: 'Thermodynamics',
    ownerId: 'user-2',
    protected: false,
    allowBackNavigation: false,
    published: true,
    createdAt: '2023-04-15T09:00:00Z',
    updatedAt: '2023-04-16T18:00:00Z',
    imageId: 'lesson-img-3',
    steps: [
      { stepId: 'step-1', type: 'info', title: 'Intro', content: '...' },
      { stepId: 'step-2', type: 'numeric_input', title: 'Heat and Work', content: '...' },
    ],
  },
  {
    id: 'lesson-4',
    title: 'Introduction to Structural Analysis',
    topic: 'Civil Engineering',
    ownerId: 'user-2',
    protected: false,
    allowBackNavigation: true,
    published: false,
    createdAt: '2023-05-20T14:00:00Z',
    updatedAt: '2023-05-20T14:00:00Z',
    imageId: 'lesson-img-4',
    steps: [],
  },
];

export const lessonResults: LessonResult[] = [
  {
    userId: 'user-1',
    lessonId: 'lesson-3',
    score: 0.5,
    totalTime: 950,
    perStepDetails: [
      { stepId: 'step-1', attempts: 1, time: 120, correct: true },
      { stepId: 'step-2', attempts: 3, time: 450, correct: false },
      { stepId: 'step-3', attempts: 1, time: 200, correct: true },
      { stepId: 'step-4', attempts: 2, time: 180, correct: false },
    ],
    finalAnswers: {
      'step-2': 1300,
      'step-4': 95,
    },
  },
    {
    userId: 'user-4',
    lessonId: 'lesson-1',
    score: 0.75,
    totalTime: 850,
    perStepDetails: [
      { stepId: 'step-1', attempts: 1, time: 100, correct: true },
      { stepId: 'step-2', attempts: 2, time: 350, correct: false },
      { stepId: 'step-3', attempts: 1, time: 250, correct: true },
      { stepId: 'step-4', attempts: 1, time: 150, correct: true },
    ],
    finalAnswers: {
      'step-2': 28,
      'step-3': 150,
    },
  },
];

export const initialClasses: Class[] = [
    { id: 'class-1', name: 'First Year Engineering' },
    { id: 'class-2', name: 'Second Year Engineering' },
];

export const initialSubjects: Subject[] = [
    { id: 'subject-1', name: 'Engineering Mechanics', classId: 'class-1' },
    { id: 'subject-2', name: 'Thermodynamics', classId: 'class-1' },
    { id: 'subject-3', name: 'Strength of Materials', classId: 'class-2' },
];

export const initialUnits: Unit[] = [
    { id: 'unit-1', name: 'Introduction to Mechanics', subjectId: 'subject-1' },
    { id: 'unit-2', name: 'Forces and Moments', subjectId: 'subject-1' },
];

export const initialProblemCategories: ProblemCategory[] = [];

export const initialEnrollments: Enrollment[] = [
    { id: 'enrol-1', userId: 'user-1', subjectId: 'subject-1', enrollmentDate: '2023-09-01T10:00:00Z' },
    { id: 'enrol-2', userId: 'user-4', subjectId: 'subject-1', enrollmentDate: '2023-09-02T11:00:00Z' },
    { id: 'enrol-3', userId: 'user-1', subjectId: 'subject-2', enrollmentDate: '2023-09-03T12:00:00Z' },
];
