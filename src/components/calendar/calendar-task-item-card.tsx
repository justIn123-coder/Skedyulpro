
'use client';

import { TaskItem } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Book } from 'lucide-react';


interface CalendarTaskItemCardProps {
    task: TaskItem;
    onToggleComplete: (id: string) => void;
}

const priorityColors: { [key in TaskItem['priority']]: string } = {
    'Low': 'bg-green-500',
    'Medium': 'bg-yellow-500',
    'High': 'bg-red-500',
};

export function CalendarTaskItemCard({ task, onToggleComplete }: CalendarTaskItemCardProps) {
  return (
    <Card className={cn(
        "flex items-center p-3 transition-all duration-200 text-card-foreground", 
        task.completed ? 'bg-muted/50 text-muted-foreground' : 'bg-card'
    )}>
        <div className="flex items-center space-x-3 flex-shrink-0">
            <Checkbox 
                id={`cal-task-${task.id}`} 
                checked={task.completed} 
                onCheckedChange={() => onToggleComplete(task.id)} 
                aria-label={`Mark task ${task.title} as ${task.completed ? 'not completed' : 'completed'}`}
            />
        </div>
        <div className="flex-grow mx-4 min-w-0">
            <p className={cn("font-semibold break-words", task.completed && "line-through")}>
                {task.title}
            </p>
            {task.subject && (
                <div className="flex items-center text-xs text-muted-foreground mt-1">
                    <Book className="mr-1.5 h-3 w-3" />
                    <span>{task.subject}</span>
                </div>
            )}
        </div>
        <div className="flex-shrink-0">
            <Badge variant={task.completed ? 'outline' : 'default'} className={cn(
                !task.completed && priorityColors[task.priority],
                !task.completed && 'text-white'
            )}>
                {task.priority}
            </Badge>
        </div>
    </Card>
  );
}
