
'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { ScheduleItem, TeacherItem } from '@/lib/types';
import { daysOfWeek, semesters } from '@/lib/types';
import { format, getDay } from 'date-fns';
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
import useLocalStorage from '@/hooks/use-local-storage';

const scheduleSchema = z.object({
  subject: z.string().min(1, { message: 'Subject or Event Name is required.' }),
  details: z.string().optional(),
  room: z.string().optional(),
  teacher: z.string().optional(),
  semester: z.enum(semesters),
  day: z.enum(daysOfWeek),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format.'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format.'),
  notes: z.string().optional(),
  color: z.string().optional(),
  date: z.string().optional(),
}).refine(data => !data.startTime || !data.endTime || data.startTime < data.endTime, {
  message: 'End time must be after start time.',
  path: ['endTime'],
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

interface AddScheduleDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  schedule: ScheduleItem[];
  setSchedule: React.Dispatch<React.SetStateAction<ScheduleItem[]>>;
  editingItem: ScheduleItem | null;
  setEditingItem: (item: ScheduleItem | null) => void;
  defaultDate?: Date;
  isEventMode?: boolean;
}

const colorPalette = [
    '#F44336', '#E91E63', '#9C27B0', '#673AB7', '#3F51B5',
    '#2196F3', '#03A9F4', '#00BCD4', '#009688', '#4CAF50',
    '#8BC34A', '#CDDC39', '#FFEB3B', '#FFC107', '#FF9800',
    '#FF5722', '#795548', '#9E9E9E', '#607D8B'
];

const getRandomColor = () => {
  return colorPalette[Math.floor(Math.random() * colorPalette.length)];
};

export function AddScheduleDialog({ isOpen, setIsOpen, schedule, setSchedule, editingItem, setEditingItem, defaultDate, isEventMode = false }: AddScheduleDialogProps) {
  const { toast } = useToast();
  const [teachers] = useLocalStorage<TeacherItem[]>('teachers', []);
  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      subject: '',
      details: '',
      room: '',
      teacher: '',
      semester: 'First',
      day: 'Monday',
      startTime: '',
      endTime: '',
      notes: '',
      color: '',
      date: '',
    },
  });

  useEffect(() => {
    if (editingItem) {
      form.reset({
        ...editingItem,
        date: editingItem.date ? format(new Date(editingItem.date), 'yyyy-MM-dd') : '',
      });
    } else {
        const today = defaultDate ? defaultDate : new Date();
        const dayOfWeekIndex = (getDay(today) + 6) % 7;
        form.reset({
            subject: '',
            details: '',
            room: '',
            teacher: '',
            semester: 'First',
            day: daysOfWeek[dayOfWeekIndex],
            startTime: '',
            endTime: '',
            notes: '',
            color: '',
            date: isEventMode ? format(today, 'yyyy-MM-dd') : '',
        });
    }
  }, [editingItem, form, isOpen, defaultDate, isEventMode]);

  const onSubmit = (data: ScheduleFormValues) => {
    const dataToSave: Partial<ScheduleItem> = { ...data };
    
    if(isEventMode && data.date) {
        dataToSave.day = daysOfWeek[(getDay(new Date(data.date)) + 6) % 7];
    } else if (!isEventMode) {
        delete dataToSave.date;
    }


    if (editingItem) {
      const updatedSchedule = schedule.map((item) =>
        item.id === editingItem.id ? { ...item, ...dataToSave, color: data.color || item.color } as ScheduleItem : item
      );
      setSchedule(updatedSchedule);
      toast({ title: 'Success', description: 'Schedule item updated.' });
    } else {
      const newColor = getRandomColor();
      setSchedule([...schedule, { id: uuidv4(), ...dataToSave, color: newColor } as ScheduleItem]);
      toast({ title: 'Success', description: 'Schedule item added.' });
    }
    setIsOpen(false);
    setEditingItem(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingItem(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingItem ? 'Edit' : 'Add'} {isEventMode ? 'Event' : 'Schedule Item'}</DialogTitle>
          <DialogDescription>
            {editingItem ? 'Update the details.' : `Fill in the details for a new ${isEventMode ? 'event' : 'schedule item'}.`}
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
                          <FormLabel>{isEventMode ? 'Event Name' : 'Subject'}</FormLabel>
                          <FormControl>
                              <Input placeholder={isEventMode ? "e.g. Team Meeting" : "e.g. Mathematics"} {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    {isEventMode && (
                        <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Date</FormLabel>
                                <FormControl>
                                <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <FormControl>
                                <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="endTime"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <FormControl>
                                <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                      control={form.control}
                      name="notes"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Notes (Optional)</FormLabel>
                           <FormControl>
                            <Textarea placeholder="e.g. Discuss Q3 budget" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />

                    {!isEventMode && (
                      <>
                        <FormField
                        control={form.control}
                        name="details"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Details (Optional)</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g. Final exam" {...field} />
                            </FormControl>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="room"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Room (Optional)</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Room 101" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="teacher"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Teacher (Optional)</FormLabel>
                                 <FormControl>
                                    <Input placeholder="e.g. Dr. Smith" {...field} list="teacher-list" />
                                </FormControl>
                                <datalist id="teacher-list">
                                    {teachers.map(teacher => (
                                        <option key={teacher.id} value={teacher.name} />
                                    ))}
                                </datalist>
                                <FormMessage />
                                </FormItem>
                            )}
                            />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                            <FormField
                                control={form.control}
                                name="day"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Day of Week</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a day" />
                                        </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                        {daysOfWeek.map(day => (
                                            <SelectItem key={day} value={day}>{day}</SelectItem>
                                        ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                      </>
                    )}
                    {editingItem && (
                        <FormField
                            control={form.control}
                            name="color"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Color</FormLabel>
                                <FormControl>
                                    <Input type="color" {...field} value={field.value ?? '#000000'} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                    )}
                    
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingItem ? 'Save Changes' : `Add ${isEventMode ? 'Event' : 'Item'}`}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

    

    

