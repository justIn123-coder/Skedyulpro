
'use client';

import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { v4 as uuidv4 } from 'uuid';
import type { TeacherItem } from '@/lib/types';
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
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, User } from 'lucide-react';

const teacherSchema = z.object({
  name: z.string().min(1, { message: 'Teacher name is required.' }),
  room: z.string().min(1, { message: 'Room number is required.' }),
  email: z.string().email({ message: 'Invalid email address.' }).optional().or(z.literal('')),
  phone: z.string().optional(),
  avatarUrl: z.string().nullable().optional(),
  subjects: z.array(z.string()).default([]),
});

type TeacherFormValues = z.infer<typeof teacherSchema>;

interface AddTeacherDialogProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  teachers: TeacherItem[];
  setTeachers: React.Dispatch<React.SetStateAction<TeacherItem[]>>;
  editingTeacher: TeacherItem | null;
  setEditingTeacher: (item: TeacherItem | null) => void;
}

export function AddTeacherDialog({ isOpen, setIsOpen, teachers, setTeachers, editingTeacher, setEditingTeacher }: AddTeacherDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const form = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      name: '',
      room: '',
      email: '',
      phone: '',
      avatarUrl: null,
      subjects: [],
    },
  });

  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length > 1) {
        return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2) || '?';
  }

  useEffect(() => {
    if (editingTeacher) {
      form.reset({
        ...editingTeacher,
        subjects: editingTeacher.subjects || [],
      });
      setPreview(editingTeacher.avatarUrl || null);
    } else {
      form.reset({
        name: '',
        room: '',
        email: '',
        phone: '',
        avatarUrl: null,
        subjects: [],
      });
      setPreview(null);
    }
  }, [editingTeacher, form, isOpen]);

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        form.setValue('avatarUrl', result);
        setPreview(result);
      };
      reader.readAsDataURL(file);
    }
  };


  const onSubmit = (data: TeacherFormValues) => {
    if (editingTeacher) {
      const updatedTeachers = teachers.map((teacher) =>
        teacher.id === editingTeacher.id ? { ...teacher, ...data } : teacher
      );
      setTeachers(updatedTeachers);
      toast({ title: 'Success', description: 'Teacher details updated.' });
    } else {
      setTeachers([...teachers, { id: uuidv4(), ...data }]);
      toast({ title: 'Success', description: 'Teacher added.' });
    }
    setIsOpen(false);
    setEditingTeacher(null);
  };

  const nameValue = form.watch('name');

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        setIsOpen(open);
        if (!open) {
          setEditingTeacher(null);
        }
    }}>
      <DialogContent className="sm:max-w-[425px] grid-rows-[auto_minmax(0,1fr)_auto] max-h-[90svh] p-0">
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>{editingTeacher ? 'Edit' : 'Add'} Teacher</DialogTitle>
          <DialogDescription>
            {editingTeacher ? 'Update the details of your teacher.' : 'Fill in the details for a new teacher.'}
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="overflow-y-auto">
            <div className="p-6">
                <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="flex justify-center mb-4">
                        <div className="relative">
                            <Avatar className="w-24 h-24 text-4xl">
                                <AvatarImage src={preview || undefined} alt="Teacher avatar" />
                                <AvatarFallback className="bg-muted">
                                    {nameValue ? getInitials(nameValue) : <User />}
                                </AvatarFallback>
                            </Avatar>
                            <Button 
                                type="button" 
                                size="icon" 
                                className="absolute bottom-0 right-0 rounded-full h-8 w-8"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="h-4 w-4"/>
                            </Button>
                             <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleAvatarChange}
                                accept="image/*"
                                className="hidden"
                            />
                        </div>
                    </div>
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                              <Input placeholder="e.g. John Doe" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                     <FormField
                      control={form.control}
                      name="room"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Room Number</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. C-204" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Email (Optional)</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. john.doe@example.com" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Phone (Optional)</FormLabel>
                           <FormControl>
                            <Input placeholder="e.g. (123) 456-7890" {...field} />
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                    />
                    <DialogFooter className="pt-4 p-0">
                        <Button type="submit">{editingTeacher ? 'Save Changes' : 'Add Teacher'}</Button>
                    </DialogFooter>
                </form>
                </Form>
            </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
