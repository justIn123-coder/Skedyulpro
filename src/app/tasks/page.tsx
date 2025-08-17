
'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { TaskView } from '@/components/tasks/task-view';
import { AddTaskDialog } from '@/components/tasks/add-task-dialog';
import { TaskItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';

export default function TasksPage({ params, searchParams }: { params: any, searchParams: any }) {
  const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  const handleOpenAddDialog = () => {
    setEditingTask(null);
    setIsDialogOpen(true);
  };
  
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Tasks</h1>
        <p className="text-muted-foreground">Manage your tasks here.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto">
        {isClient ? (
            <TaskView tasks={tasks} setEditingTask={setEditingTask} setIsDialogOpen={setIsDialogOpen} />
        ) : (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">Loading tasks...</p>
            </div>
        )}
      </main>
      <Button 
        onClick={handleOpenAddDialog} 
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-accent/80 dark:bg-accent/80 backdrop-blur-sm border border-white/20 hover:bg-accent dark:hover:bg-accent"
        size="icon"
        aria-label="Add task item"
      >
        <PlusCircle className="h-6 w-6" />
      </Button>
       <AddTaskDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        tasks={tasks}
        setTasks={setTasks}
        editingTask={editingTask}
        setEditingTask={setEditingTask}
      />
    </div>
  );
}
