'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { OptimizeTimetableInput } from '@/ai/flows/optimize-timetable';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Trash2, Loader2, Wand2 } from 'lucide-react';

const optimizeSchema = z.object({
  subjects: z.array(z.object({
    name: z.string().min(1, 'Subject name is required.'),
    duration: z.coerce.number().min(1, 'Duration must be at least 1 minute.'),
  })).min(1, 'Please add at least one subject.'),
  preferredStudyTimes: z.array(z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)-([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time range format (e.g., 09:00-12:00).')).min(1, 'Please add at least one preferred time.'),
  breakDuration: z.coerce.number().min(0, 'Break duration cannot be negative.'),
  availableTime: z.coerce.number().min(1, 'Available time must be at least 1 hour.'),
});

interface OptimizeFormProps {
  onOptimize: (data: OptimizeTimetableInput) => void;
  isLoading: boolean;
}

export function OptimizeForm({ onOptimize, isLoading }: OptimizeFormProps) {
  const form = useForm<OptimizeTimetableInput>({
    resolver: zodResolver(optimizeSchema),
    defaultValues: {
      subjects: [{ name: '', duration: 60 }],
      preferredStudyTimes: ['09:00-12:00', '14:00-17:00'],
      breakDuration: 15,
      availableTime: 8,
    },
  });

  const { fields: subjectFields, append: appendSubject, remove: removeSubject } = useFieldArray({
    control: form.control,
    name: 'subjects',
  });

  const { fields: timeFields, append: appendTime, remove: removeTime } = useFieldArray({
    control: form.control,
    name: 'preferredStudyTimes',
  });

  return (
    <Card>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onOptimize)} className="space-y-6">
            
            {/* Subjects */}
            <div className="space-y-2">
              <FormLabel>Subjects & Duration (minutes)</FormLabel>
              {subjectFields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-start">
                  <FormField
                    control={form.control}
                    name={`subjects.${index}.name`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <Input placeholder="Subject Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`subjects.${index}.duration`}
                    render={({ field }) => (
                      <FormItem className="w-24">
                        <FormControl>
                          <Input type="number" placeholder="Mins" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeSubject(index)} disabled={subjectFields.length <= 1}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => appendSubject({ name: '', duration: 60 })}>
                <PlusCircle className="h-4 w-4 mr-2" /> Add Subject
              </Button>
            </div>

             {/* Preferred Times */}
            <div className="space-y-2">
              <FormLabel>Preferred Study Times (24h format)</FormLabel>
              {timeFields.map((field, index) => (
                <div key={field.id} className="flex gap-2 items-center">
                   <FormField
                    control={form.control}
                    name={`preferredStudyTimes.${index}`}
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                            <Input placeholder="e.g., 09:00-12:00" {...field} value={field.value || ''} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                    />
                  <Button type="button" variant="ghost" size="icon" onClick={() => removeTime(index)} disabled={timeFields.length <= 1}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => appendTime('')}>
                <PlusCircle className="h-4 w-4 mr-2" /> Add Time Slot
              </Button>
            </div>
            
            {/* Other fields */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="breakDuration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Break Duration (mins)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="availableTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Available Time (hours)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button type="submit" disabled={isLoading} className="w-full">
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Optimizing...
                </>
              ) : (
                <>
                  <Wand2 className="mr-2 h-4 w-4" /> Optimize My Schedule
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
