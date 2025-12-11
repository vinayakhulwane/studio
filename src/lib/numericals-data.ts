import type { NumericalProblem, NumericalProblemVersion } from './types';

export const numericalProblems: NumericalProblem[] = [
  {
    id: 'num-1',
    problemCode: 1,
    title: 'Simple Lifting Machine',
    classId: 'class-1',
    subjectId: 'subject-1',
    unitId: 'unit-1',
    difficulty: 'Easy',
    language: 'English',
    protected: false,
    allowBackNavigation: true,
    ownerId: 'user-2',
    createdAt: '2023-08-01T10:00:00Z',
    updatedAt: '2023-08-01T10:00:00Z',
    status: 'Published',
    givenData: [
      { id: 'gd-1', symbol: 'W', meaning: 'Load', value: '1400', unit: 'N' },
      { id: 'gd-2', symbol: 'P', meaning: 'Effort', value: '50', unit: 'N' },
    ],
    steps: [
      {
        id: 'step-1',
        type: 'numeric_input',
        title: 'Calculate MA',
        question: 'Calculate the Mechanical Advantage (MA).',
        hint: 'MA = W / P',
        points: 2,
        correctAnswer: 28,
        tolerance: { type: 'absolute', value: 0.01 },
      }
    ],
  },
  {
    id: 'num-2',
    problemCode: 2,
    title: 'Ohm\'s Law Application',
    classId: 'class-1',
    subjectId: 'subject-2',
    unitId: 'unit-2',
    difficulty: 'Medium',
    language: 'English',
    protected: true,
    allowBackNavigation: true,
    ownerId: 'user-2',
    createdAt: '2023-08-05T11:00:00Z',
    updatedAt: '2023-08-05T11:00:00Z',
    status: 'Published',
    givenData: [
      { id: 'gd-1', symbol: 'V', meaning: 'Voltage', value: '12', unit: 'V' },
      { id: 'gd-2', symbol: 'R', meaning: 'Resistance', value: '4', unit: 'Ω' },
    ],
    steps: [
       {
        id: 'step-1',
        type: 'numeric_input',
        title: 'Calculate Current',
        question: 'Calculate the current (I) in Amperes.',
        hint: 'I = V / R',
        points: 3,
        correctAnswer: 3,
        tolerance: { type: 'absolute', value: 0.01 },
      }
    ],
  }
];

export const numericalProblemVersions: NumericalProblemVersion[] = [];
