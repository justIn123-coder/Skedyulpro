'use server';

import { optimizeTimetable, type OptimizeTimetableInput, type OptimizeTimetableOutput } from "@/ai/flows/optimize-timetable";
import { suggestGradeImprovement, type SuggestGradeImprovementInput, type SuggestGradeImprovementOutput } from "@/ai/flows/suggest-grade-improvement";

export async function runOptimizeTimetable(input: OptimizeTimetableInput): Promise<OptimizeTimetableOutput> {
  try {
    const result = await optimizeTimetable(input);
    return result;
  } catch (error) {
    console.error("Error optimizing timetable:", error);
    throw new Error("Failed to optimize timetable. Please try again.");
  }
}

export async function runSuggestGradeImprovement(input: SuggestGradeImprovementInput): Promise<SuggestGradeImprovementOutput> {
    try {
        const result = await suggestGradeImprovement(input);
        return result;
    } catch (error) {
        console.error("Error suggesting grade improvement:", error);
        throw new Error("Failed to generate suggestions. Please try again.");
    }
}
