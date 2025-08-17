
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { GradeItem, ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { PlusCircle, ChevronLeft } from 'lucide-react';
import { GradeView } from '@/components/grade/grade-view';
import { AddGradeDialog } from '@/components/ui/add-grade-dialog';
import { useRouter } from 'next/navigation';

export default function GradePage({ params, searchParams }: { params: any, searchParams: any }) {
    const [grades, setGrades] = useLocalStorage<GradeItem[]>('grades', []);
    const [schedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingGrade, setEditingGrade] = useState<GradeItem | null>(null);
    const [isClient, setIsClient] = useState(false);
    const router = useRouter();

    useEffect(() => {
        setIsClient(true);
    }, []);

    const uniqueSubjects = isClient ? [...new Set(schedule.map(item => item.subject))] : [];
    
    const handleOpenAddDialog = () => {
        setEditingGrade(null);
        setIsDialogOpen(true);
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
                    <h1 className="text-xl font-bold font-headline">Grades</h1>
                    <p className="text-sm text-muted-foreground hidden md:block">Manage and calculate your academic grades.</p>
                </div>
                 <Button size="icon" variant="ghost" onClick={handleOpenAddDialog}>
                    <PlusCircle className="h-6 w-6" />
                    <span className="sr-only">Add Grade</span>
                </Button>
            </header>
            <main className="flex-1 p-4 overflow-auto">
                {isClient ? (
                    <GradeView 
                        grades={grades} 
                        setGrades={setGrades}
                        subjects={uniqueSubjects}
                        setEditingGrade={setEditingGrade}
                        setIsDialogOpen={setIsDialogOpen}
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                        <p className="text-lg font-semibold">Loading grades...</p>
                    </div>
                )}
            </main>
            <AddGradeDialog
                isOpen={isDialogOpen}
                setIsOpen={setIsDialogOpen}
                grades={grades}
                setGrades={setGrades}
                editingGrade={editingGrade}
                setEditingGrade={setEditingGrade}
                subjects={uniqueSubjects}
            />
        </div>
    );
}
