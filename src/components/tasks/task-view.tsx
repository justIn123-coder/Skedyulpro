
'use client';

import { TaskItem } from '@/lib/types';
import useLocalStorage from '@/hooks/use-local-storage';
import { TaskCard } from './task-card';

interface TaskViewProps {
    tasks: TaskItem[];
    setEditingTask: (task: TaskItem | null) => void;
    setIsDialogOpen: (isOpen: boolean) => void;
}

export function TaskView({ tasks, setEditingTask, setIsDialogOpen }: TaskViewProps) {
    const [,setTasks] = useLocalStorage<TaskItem[]>('tasks', []);

    if (tasks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <p className="text-lg font-semibold">No tasks yet.</p>
                <p>Click the button below to add a new task.</p>
            </div>
        );
    }

    const handleEdit = (task: TaskItem) => {
        setEditingTask(task);
        setIsDialogOpen(true);
    };

    const handleDelete = (id: string) => {
        setTasks(currentTasks => currentTasks.filter(task => task.id !== id));
    };

    const handleToggleComplete = (id: string) => {
        setTasks(currentTasks => 
            currentTasks.map(task => 
                task.id === id ? { ...task, completed: !task.completed } : task
            )
        );
    };
    
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
       {tasks.map(task => (
           <TaskCard 
            key={task.id} 
            task={task} 
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleComplete={handleToggleComplete}
            />
       ))}
    </div>
  );
}
