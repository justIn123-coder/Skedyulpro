
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { TaskItem } from '@/lib/types';
import { taskPriorities } from '@/lib/types';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '../ui/checkbox';

const taskSchema = z.object({
  title: z.string().min(1, { message: 'Title is required.' }),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  priority: z.enum(taskPriorities, { required_error: 'Please select a priority.' }),
  completed: z.boolean().default(false),
  subject: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

interface AddTaskDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  tasks: TaskItem[];
  setTasks: React.Dispatch<React.SetStateAction<TaskItem[]>>;
  editingTask: TaskItem | null;
  setEditingTask: (item: TaskItem | null) => void;
}

export function AddTaskDialog({ isOpen, setIsOpen, tasks, setTasks, editingTask, setEditingTask }: AddTaskDialogProps) {
  const { toast } = useToast();
  const form = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      description: '',
      dueDate: '',
      priority: 'Medium',
      completed: false,
      subject: '',
    },
  });

  useEffect(() => {
    if (editingTask) {
      form.reset({
        ...editingTask,
        dueDate: editingTask.dueDate ? editingTask.dueDate : '',
      });
    } else {
      form.reset({
        title: '',
        description: '',
        dueDate: '',
        priority: 'Medium',
        completed: false,
        subject: '',
      });
    }
  }, [editingTask, form, isOpen]);

  const onSubmit = (data: TaskFormValues) => {
    if (editingTask) {
      const updatedTasks = tasks.map((task) =>
        task.id === editingTask.id ? { ...task, ...data } : task
      );
      setTasks(updatedTasks);
      toast({ title: 'Success', description: 'Task updated.' });
    } else {
      setTasks([...tasks, { id: uuidv4(), ...data, completed: data.completed ?? false }]);
      toast({ title: 'Success', description: 'Task added.' });
    }
    setIsOpen(false);
    setEditingTask(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingTask(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingTask ? 'Edit' : 'Add'} Task</DialogTitle>
          <DialogDescription>
            {editingTask ? 'Update the details of your task.' : 'Fill in the details for a new task.'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto">
            <div className="p-6">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. Finish math homework" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Description (Optional)</FormLabel>
                           <FormControl>
                            <Textarea placeholder="e.g. Chapter 5, exercises 1-10" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="dueDate"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Due Date</FormLabel>
                                <FormControl>
                                <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="priority"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Priority</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a priority" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    {taskPriorities.map(priority => (
                                        <SelectItem key={priority} value={priority}>{priority}</SelectItem>
                                    ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                      control={form.control}
                      name="subject"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Related Subject (Optional)</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. Mathematics" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                        control={form.control}
                        name="completed"
                        render={({ field }) => (
                            <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                            <FormControl>
                                <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                                <FormLabel>
                                Mark as completed
                                </FormLabel>
                            </div>
                            </FormItem>
                        )}
                    />
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingTask ? 'Save Changes' : 'Add Task'}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
