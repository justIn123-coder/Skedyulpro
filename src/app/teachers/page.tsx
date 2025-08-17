
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle, Import, ChevronLeft } from 'lucide-react';
import { TeacherView } from '@/components/teachers/teacher-view';
import { AddTeacherDialog } from '@/components/teachers/add-teacher-dialog';
import { TeacherItem, ScheduleItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import { useRouter } from 'next/navigation';

export default function TeachersPage({ params, searchParams }: { params: any, searchParams: any }) {
  const [teachers, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
  const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<TeacherItem | null>(null);
  const [isClient, setIsClient] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleOpenAddDialog = () => {
    setEditingTeacher(null);
    setIsDialogOpen(true);
  };
  
  const handleImportFromSchedule = () => {
    const updatedTeachers = [...teachers];
    const newTeachers: TeacherItem[] = [];
    let addedCount = 0;
    let updatedCount = 0;

    schedule.forEach(item => {
        if (item.teacher) {
            const existingTeacherIndex = updatedTeachers.findIndex(t => t.name.toLowerCase() === item.teacher!.toLowerCase());
            
            if (existingTeacherIndex > -1) {
                // Update existing teacher
                const teacher = updatedTeachers[existingTeacherIndex];
                if (!teacher.subjects) {
                    teacher.subjects = [];
                }
                const hasSubject = teacher.subjects.some(s => s.toLowerCase() === item.subject.toLowerCase());
                if (!hasSubject) {
                    teacher.subjects.push(item.subject);
                    if(!teacher.name.includes('(Updated)')) updatedCount++; // Avoid double counting on multiple clicks
                }
            } else {
                 const alreadyInNewListIndex = newTeachers.findIndex(nt => nt.name.toLowerCase() === item.teacher!.toLowerCase());
                 if (alreadyInNewListIndex > -1) {
                    // Update teacher in the new list
                    const teacher = newTeachers[alreadyInNewListIndex];
                    if (!teacher.subjects) {
                        teacher.subjects = [];
                    }
                    const hasSubject = teacher.subjects.some(s => s.toLowerCase() === item.subject.toLowerCase());
                    if (!hasSubject) {
                        teacher.subjects.push(item.subject);
                    }
                 } else {
                    // Add new teacher
                    newTeachers.push({
                        id: uuidv4(),
                        name: item.teacher,
                        room: item.room || 'N/A',
                        email: '',
                        phone: '',
                        avatarUrl: null,
                        subjects: [item.subject]
                    });
                    addedCount++;
                 }
            }
        }
    });
    
    if (newTeachers.length > 0 || updatedCount > 0) {
        setTeachers(prev => [...prev.map(t => updatedTeachers.find(ut => ut.id === t.id) || t), ...newTeachers]);
        
        let description = '';
        if (addedCount > 0) {
            description += `${addedCount} new teacher(s) imported. `;
        }
        if (updatedCount > 0) {
            description += `${updatedCount} teacher(s) updated with new subjects.`;
        }

        toast({
            title: 'Import Complete',
            description: description.trim()
        });
    } else {
         toast({
            title: 'No New Information',
            description: `All teacher information from the schedule is already up-to-date.`
        });
    }
  };

  return (
    <div className="flex flex-col h-full">
        <header className="p-4 border-b flex items-center justify-between relative">
            <Button 
                variant="ghost" 
                size="icon" 
                className="md:left-4" 
                onClick={() => router.back()}
                aria-label="Go back"
            >
                <ChevronLeft className="w-6 h-6" />
            </Button>
            <div className="text-center absolute left-1/2 -translate-x-1/2">
                <h1 className="text-xl font-bold font-headline">Teachers</h1>
                <p className="text-sm text-muted-foreground hidden md:block">Manage your teacher information.</p>
            </div>
            {isClient && (
                <Button 
                    onClick={handleImportFromSchedule} 
                    size="icon" 
                    variant="default" 
                    aria-label="Import from Schedule" 
                    title="Import from Schedule"
                    className="bg-accent hover:bg-accent/90"
                >
                    <Import className="h-5 w-5" />
                </Button>
            )}
        </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TeacherView teachers={teachers} setEditingTeacher={setEditingTeacher} setIsDialogOpen={setIsDialogOpen} />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading teachers...</p>
            </div>
        )}
      </main>
      <Button 
        onClick={handleOpenAddDialog} 
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50"
        size="icon"
        aria-label="Add teacher"
      >
        <PlusCircle className="h-6 w-6" />
      </Button>
       <AddTeacherDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        teachers={teachers}
        setTeachers={setTeachers}
        editingTeacher={editingTeacher}
        setEditingTeacher={setEditingTeacher}
      />
    </div>
  );
}
