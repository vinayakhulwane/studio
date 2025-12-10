'use server';

/**
 * @fileOverview This file defines a Genkit flow for generating adaptive revision tips based on a user's lesson performance.
 *
 * The flow analyzes the user's performance data and identifies areas where the user struggled the most.
 * It then uses this information to generate personalized revision tips to help the user focus their study efforts.
 *
 * - `generateRevisionTips` - A function that takes lesson result data as input and returns personalized revision tips.
 * - `RevisionTipsInput` - The input type for the `generateRevisionTips` function.
 * - `RevisionTipsOutput` - The return type for the `generateRevisionTips` function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RevisionTipsInputSchema = z.object({
  lessonResult: z.object({
    userId: z.string(),
    lessonId: z.string(),
    score: z.number(),
    totalTime: z.number(),
    perStepDetails: z.array(
      z.object({
        stepId: z.string(),
        attempts: z.number(),
        time: z.number(),
        correct: z.boolean(),
      })
    ),
    finalAnswers: z.record(z.any()),
  }).describe('The lesson result data for a user.'),
});
export type RevisionTipsInput = z.infer<typeof RevisionTipsInputSchema>;

const RevisionTipsOutputSchema = z.object({
  revisionTips: z.array(
    z.string().describe('A personalized revision tip for the user.')
  ).describe('An array of personalized revision tips.'),
});
export type RevisionTipsOutput = z.infer<typeof RevisionTipsOutputSchema>;

export async function generateRevisionTips(input: RevisionTipsInput): Promise<RevisionTipsOutput> {
  return adaptiveRevisionTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'adaptiveRevisionTipsPrompt',
  input: {schema: RevisionTipsInputSchema},
  output: {schema: RevisionTipsOutputSchema},
  prompt: `You are an AI assistant designed to provide personalized revision tips to students based on their lesson performance.

  Analyze the following lesson result data and identify areas where the student struggled the most. Provide a list of revision tips to help the student focus their study efforts.

  Lesson Result:
  {{JSON.stringify lessonResult}}

  Revision Tips:
  `,
});

const adaptiveRevisionTipsFlow = ai.defineFlow(
  {
    name: 'adaptiveRevisionTipsFlow',
    inputSchema: RevisionTipsInputSchema,
    outputSchema: RevisionTipsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
