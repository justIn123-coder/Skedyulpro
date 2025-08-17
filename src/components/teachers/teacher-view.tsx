
'use client';

import { TeacherItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { TeacherCard } from './teacher-card';

interface TeacherViewProps {
    teachers: TeacherItem[];
    setEditingTeacher: (teacher: TeacherItem | null) => void;
    setIsDialogOpen: (isOpen: boolean) => void;
}

export function TeacherView({ teachers, setEditingTeacher, setIsDialogOpen }: TeacherViewProps) {
    const [,setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);

    if (teachers.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">No teachers yet.</p>
                <p>Click the button below to add a new teacher.</p>
            </div>
        );
    }

    const handleEdit = (teacher: TeacherItem) => {
        setEditingTeacher(teacher);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setTeachers(currentTeachers => currentTeachers.filter(teacher => teacher.id !== id));
    };
    
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
       {teachers.map(teacher => (
           <TeacherCard 
            key={teacher.id} 
            teacher={teacher} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            />
       ))}
    </div>
  );
}
