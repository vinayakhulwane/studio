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

export const NumericalProblemStepSchema = z.object({
  id: z.string().min(1),
  type: z.enum(['info', 'numeric_input', 'multi_numeric_input', 'formula', 'conceptual_question']),
  title: z.string().min(1, 'Step title is required.'),
  question: z.string().optional(),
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
    if(data.type === 'info') {
        // For info steps, question might be the main content block
        return data.question !== undefined && data.question.length > 0;
    }
    // For other types like numeric_input, question is not strictly required if title is descriptive
    return true;
}, {
    message: 'A step is missing required fields for its type.',
    path: ['type'],
});

export const GivenDataSchema = z.object({
    id: z.string(),
    symbol: z.string().min(1, { message: 'Symbol is required.' }).max(10, { message: 'Max 10 chars.'}),
    meaning: z.string().min(1, { message: 'Meaning is required.' }),
    value: z.string().min(1, { message: 'Value is required.' }),
    unit: z.string().optional(),
});

export const NumericalProblemSchema = z.object({
  id: z.string().optional(), // Optional for creation
  problemCode: z.number().optional(), // Optional for creation, assigned by server
  title: z.string().min(5, 'Title must be at least 5 characters long.').max(180, 'Title cannot be longer than 180 characters.'),
  classId: z.string().min(1, 'Class selection is required.'),
  subjectId: z.string().min(1, 'Subject selection is required.'),
  unitId: z.string().min(1, 'Unit selection is required.'),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  language: z.enum(['English', 'Hindi', 'Both']),
  protected: z.boolean(),
  allowBackNavigation: z.boolean(),
  ownerId: z.string().min(1, "Owner ID is required."),
  status: z.enum(['Draft', 'Published', 'Protected']),
  steps: z.array(NumericalProblemStepSchema).min(0),
  givenData: z.array(GivenDataSchema).optional(),
}).refine((data) => {
    if (data.givenData) {
        const symbols = data.givenData.map(d => d.symbol);
        const uniqueSymbols = new Set(symbols);
        return uniqueSymbols.size === symbols.length;
    }
    return true;
}, {
    message: "Given Data symbols must be unique.",
    path: ["givenData"],
});


export type NumericalProblemFormValues = z.infer<typeof NumericalProblemSchema>;
export type NumericalProblemStepFormValues = z.infer<typeof NumericalProblemStepSchema>;
