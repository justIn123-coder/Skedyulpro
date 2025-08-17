'use server';
/**
 * @fileOverview An AI agent for generating grade improvement suggestions.
 *
 * - suggestGradeImprovement - A function that handles the suggestion generation process.
 * - SuggestGradeImprovementInput - The input type for the suggestGradeImprovement function.
 * - SuggestGradeImprovementOutput - The return type for the suggestGradeImprovement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestGradeImprovementInputSchema = z.object({
  subject: z.string().describe('The subject the student has the lowest grade in.'),
  grade: z.string().describe('The lowest grade the student received.'),
});
export type SuggestGradeImprovementInput = z.infer<typeof SuggestGradeImprovementInputSchema>;

const SuggestGradeImprovementOutputSchema = z.object({
  suggestions: z
    .array(z.string())
    .describe('A list of actionable suggestions for the student to improve their grade.'),
});
export type SuggestGradeImprovementOutput = z.infer<typeof SuggestGradeImprovementOutputSchema>;

export async function suggestGradeImprovement(input: SuggestGradeImprovementInput): Promise<SuggestGradeImprovementOutput> {
  return suggestGradeImprovementFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestGradeImprovementPrompt',
  input: {schema: SuggestGradeImprovementInputSchema},
  output: {schema: SuggestGradeImprovementOutputSchema},
  prompt: `You are an encouraging and helpful academic advisor. A student is looking for advice on how to improve their grade in a subject they are struggling with.

  Student's lowest grade is in the subject: {{{subject}}}
  Their grade was: {{{grade}}}

  Please provide 3-4 clear, actionable, and encouraging suggestions to help the student improve in this subject. Frame the advice in a positive and supportive tone. Focus on practical study habits, resource utilization, and communication strategies.`,
});

const suggestGradeImprovementFlow = ai.defineFlow(
  {
    name: 'suggestGradeImprovementFlow',
    inputSchema: SuggestGradeImprovementInputSchema,
    outputSchema: SuggestGradeImprovementOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
