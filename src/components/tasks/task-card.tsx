
'use client';

import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Edit, Trash2, Calendar, Book, Tag } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

interface TaskCardProps {
    task: TaskItem;
    onEdit: (task: TaskItem) => void;
    onDelete: (id: string) => void;
    onToggleComplete: (id: string) => void;
}

const priorityColors = {
    'Low': 'bg-green-500',
    'Medium': 'bg-yellow-500',
    'High': 'bg-red-500',
};

export function TaskCard({ task, onEdit, onDelete, onToggleComplete }: TaskCardProps) {

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(task);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(task.id);
  };

  return (
    <Card className={cn(
        "flex flex-col h-full transition-all duration-200", 
        task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-card'
    )}>
      <CardHeader>
        <div className="flex items-start justify-between">
            <CardTitle className={cn("text-lg", task.completed && "line-through")}>{task.title}</CardTitle>
            <Badge variant={task.completed ? 'outline' : 'default'} className={cn(
                !task.completed && priorityColors[task.priority],
                !task.completed && 'text-white'
            )}>
                {task.priority}
            </Badge>
        </div>
        {task.description && <CardDescription className={cn(task.completed && "line-through")}>{task.description}</CardDescription>}
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        {task.dueDate && (
             <div className="flex items-center text-sm">
                <Calendar className="mr-2 h-4 w-4" />
                <span>Due: {format(parseISO(task.dueDate), 'PPP')}</span>
            </div>
        )}
        {task.subject && (
            <div className="flex items-center text-sm">
                <Book className="mr-2 h-4 w-4" />
                <span>{task.subject}</span>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between items-center">
         <div className="flex items-center space-x-2">
            <Checkbox id={`task-${task.id}`} checked={task.completed} onCheckedChange={() => onToggleComplete(task.id)} />
            <label
                htmlFor={`task-${task.id}`}
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
                {task.completed ? 'Completed' : 'Mark as done'}
            </label>
        </div>
        <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEditClick}>
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit Task</span>
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDeleteClick}>
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete Task</span>
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
