// src/ai/flows/optimize-timetable.ts
'use server';
/**
 * @fileOverview A timetable optimization AI agent.
 *
 * - optimizeTimetable - A function that handles the timetable optimization process.
 * - OptimizeTimetableInput - The input type for the optimizeTimetable function.
 * - OptimizeTimetableOutput - The return type for the optimizeTimetable function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const OptimizeTimetableInputSchema = z.object({
  subjects: z
    .array(
      z.object({
        name: z.string().describe('The name of the subject.'),
        duration: z.number().describe('The duration of the subject in minutes.'),
      })
    )
    .describe('The list of subjects to include in the timetable.'),
  preferredStudyTimes: z
    .array(z.string())
    .describe(
      'The preferred study times, as a list of time ranges in 24-hour format (e.g., 09:00-12:00).'
    ),
  breakDuration: z.number().describe('The duration of breaks in minutes.'),
  availableTime: z.number().describe('Available time in hours for study.'),
});
export type OptimizeTimetableInput = z.infer<typeof OptimizeTimetableInputSchema>;

const OptimizeTimetableOutputSchema = z.object({
  timetable: z
    .array(
      z.object({
        timeSlot: z.string().describe('The time slot for the subject (e.g., 09:00-10:00).'),
        subject: z.string().describe('The name of the subject.'),
      })
    )
    .describe('The optimized timetable.'),
  reasoning: z.string().describe('The AI reasoning for the optimized timetable.'),
});
export type OptimizeTimetableOutput = z.infer<typeof OptimizeTimetableOutputSchema>;

export async function optimizeTimetable(input: OptimizeTimetableInput): Promise<OptimizeTimetableOutput> {
  return optimizeTimetableFlow(input);
}

const prompt = ai.definePrompt({
  name: 'optimizeTimetablePrompt',
  input: {schema: OptimizeTimetableInputSchema},
  output: {schema: OptimizeTimetableOutputSchema},
  prompt: `You are an AI assistant designed to generate an optimized timetable for students.

  Consider the following information to create an effective and balanced study schedule:

  Subjects: {{#each subjects}}{{{this.name}}} ({{{this.duration}}} minutes){{#unless @last}}, {{/unless}}{{/each}}
  Preferred Study Times: {{#each preferredStudyTimes}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Break Duration: {{{breakDuration}}} minutes
  Available Time: {{{availableTime}}} hours

  Generate a timetable that incorporates all subjects, respects the preferred study times, includes breaks, and makes the most of the available time.
  Provide a brief reasoning for the generated timetable.
  Ensure that the subjects do not overlap in the timetable.

  Timetable:
  `, // Ensure that the subjects do not overlap in the timetable.
});

const optimizeTimetableFlow = ai.defineFlow(
  {
    name: 'optimizeTimetableFlow',
    inputSchema: OptimizeTimetableInputSchema,
    outputSchema: OptimizeTimetableOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
