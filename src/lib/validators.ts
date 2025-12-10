import { z } from 'zod';

const ToleranceSchema = z.object({
  type: z.enum(['absolute', 'percentage']),
  value: z.number().positive(),
});

const MultiNumericFieldSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  correctAnswer: z.number(),
  tolerance: ToleranceSchema,
});

const NumericalProblemStepSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['info', 'numeric_input', 'multi_numeric_input', 'formula', 'conceptual_question']),
  title: z.string().min(1, 'Step title is required.'),
  question: z.string().min(1, 'Question text is required.'),
  hint: z.string().optional(),
  points: z.number().min(0),
  lockNextUntilCorrect: z.boolean().optional(),
  
  // Type-specific fields
  correctAnswer: z.number().optional(),
  tolerance: ToleranceSchema.optional(),
  expectedDecimalPlaces: z.number().int().min(0).optional(),
  fields: z.array(MultiNumericFieldSchema).optional(),
  equation: z.string().optional(),
  expectedKeywords: z.array(z.string()).optional(),
}).refine(data => {
    if (data.type === 'numeric_input') {
        return data.correctAnswer !== undefined && data.tolerance !== undefined;
    }
    if (data.type === 'multi_numeric_input') {
        return data.fields && data.fields.length > 0;
    }
    if (data.type === 'formula') {
        return data.equation !== undefined;
    }
    if (data.type === 'conceptual_question') {
        return data.expectedKeywords && data.expectedKeywords.length > 0;
    }
    return true;
}, {
    message: 'A step is missing required fields for its type.',
    path: ['type'],
});

export const GivenDataSchema = z.object({
    id: z.string().min(1),
    symbol: z.string().min(1),
    meaning: z.string().min(1),
    value: z.string().min(1),
    unit: z.string().min(1),
});

export const NumericalProblemSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, 'Title is required.'),
  unit: z.string().min(1, 'Unit/Chapter is required.'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  language: z.enum(['English', 'Hindi', 'Both']),
  protected: z.boolean(),
  allowBackNavigation: z.boolean(),
  ownerId: z.string().min(1),
  status: z.enum(['Draft', 'Published', 'Protected']),
  steps: z.array(NumericalProblemStepSchema).min(1, 'At least one step is required.'),
  givenData: z.array(GivenDataSchema).optional(),
});
