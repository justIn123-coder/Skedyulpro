
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { GradeItem } from '@/lib/types';
import { semesters } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';

const gradeSchema = z.object({
  subject: z.string().min(1, { message: 'Please select a subject.' }),
  grade: z.coerce.number({invalid_type_error: "Grade must be a number."}).min(0, 'Grade must be non-negative.'),
  credits: z.coerce.number().min(0, 'Credits must be non-negative.'),
  semester: z.enum(semesters, { required_error: 'Please select a semester.' }),
});

type GradeFormValues = z.infer<typeof gradeSchema>;

interface AddGradeDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  grades: GradeItem[];
  setGrades: React.Dispatch<React.SetStateAction<GradeItem[]>>;
  editingGrade: GradeItem | null;
  setEditingGrade: (item: GradeItem | null) => void;
  subjects: string[];
}

export function AddGradeDialog({ isOpen, setIsOpen, grades, setGrades, editingGrade, setEditingGrade, subjects }: AddGradeDialogProps) {
  const { toast } = useToast();
  const form = useForm<GradeFormValues>({
    resolver: zodResolver(gradeSchema),
    defaultValues: {
      subject: '',
      credits: 3,
      semester: 'First',
    },
  });

  useEffect(() => {
    if (editingGrade) {
      form.reset(editingGrade);
    } else {
      form.reset({
        subject: '',
        grade: undefined,
        credits: 3,
        semester: 'First',
      });
    }
  }, [editingGrade, form, isOpen]);

  const onSubmit = (data: GradeFormValues) => {
    if (editingGrade) {
      const updatedGrades = grades.map((grade) =>
        grade.id === editingGrade.id ? { ...grade, ...data } : grade
      );
      setGrades(updatedGrades);
      toast({ title: 'Success', description: 'Grade updated.' });
    } else {
      setGrades([...grades, { id: uuidv4(), ...data }]);
      toast({ title: 'Success', description: 'Grade added.' });
    }
    setIsOpen(false);
    setEditingGrade(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingGrade(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingGrade ? 'Edit' : 'Add'} Grade</DialogTitle>
          <DialogDescription>
            {editingGrade ? 'Update the details of your grade.' : 'Fill in the details for a new grade entry.'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto">
            <div className="p-6">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                        control={form.control}
                        name="subject"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Subject</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a subject" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {subjects.map(subject => (
                                    <SelectItem key={subject} value={subject}>{subject}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                        control={form.control}
                        name="grade"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Grade</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="e.g. 1.25 or 85" {...field} onChange={event => field.onChange(event.target.value === '' ? undefined : +event.target.value)} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                         <FormField
                        control={form.control}
                        name="credits"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Credits</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="e.g. 3" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="semester"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Semester</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a semester" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {semesters.map(semester => (
                                    <SelectItem key={semester} value={semester}>{semester}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingGrade ? 'Save Changes' : 'Add Grade'}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
