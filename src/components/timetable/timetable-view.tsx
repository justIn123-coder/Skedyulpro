
// src/components/timetable/timetable-view.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import type { ScheduleItem } from '@/lib/types';
import { daysOfWeek } from '@/lib/types';
import { AddScheduleDialog } from './add-schedule-dialog';
import { ScheduleItemCard } from './schedule-item-card';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { getDay } from 'date-fns';
import { ScrollArea } from '../ui/scroll-area';
import { Separator } from '../ui/separator';

const getToday = () => {
  const todayIndex = (getDay(new Date()) + 6) % 7; // Monday is 0
  return daysOfWeek[todayIndex];
};

export function TimetableView() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ScheduleItem | null>(null);
  const [isClient, setIsClient] = useState(false);
  
  const [selectedDay, setSelectedDay] = useLocalStorage<ScheduleItem['day']>(
    'selectedDay',
    getToday()
  );

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const handleEdit = (item: ScheduleItem) => {
    setEditingItem(item);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  const handleOpenAddDialog = () => {
    setEditingItem(null);
    setIsDialogOpen(true);
  };

  const filteredSchedule = useMemo(() => {
    return schedule
      .filter(item => item.day === selectedDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [schedule, selectedDay]);

  const dayAbbreviations = {
    'Monday': 'Mon',
    'Tuesday': 'Tue',
    'Wednesday': 'Wed',
    'Thursday': 'Thu',
    'Friday': 'Fri',
    'Saturday': 'Sat',
    'Sunday': 'Sun'
  };

  if (!isClient) {
    return null; // or a loading skeleton
  }

  return (
    <div className="bg-card p-2 sm:p-4 rounded-lg shadow-sm flex flex-col h-full relative">
      <div className="flex flex-col mb-4">
        <div className="flex w-full justify-center gap-1 sm:gap-2 overflow-x-auto pb-2">
            {daysOfWeek.map((day) => (
                <Button 
                    key={day} 
                    variant={selectedDay === day ? 'default' : 'outline'}
                    onClick={() => setSelectedDay(day)}
                    className="shrink-0 text-xs sm:text-sm px-2 sm:px-4"
                >
                    <span className="sm:hidden">{dayAbbreviations[day]}</span>
                    <span className="hidden sm:inline">{day}</span>
                </Button>
            ))}
        </div>
        <Separator className="mt-2"/>
      </div>

      <ScrollArea className="flex-1">
        <div className="h-full px-2 sm:px-0">
            {filteredSchedule.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredSchedule.map((item) => (
                        <ScheduleItemCard 
                            key={item.id} 
                            item={item} 
                            onEdit={handleEdit} 
                            onDelete={handleDelete} 
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                    <p className="text-lg font-semibold">No events scheduled for {selectedDay}.</p>
                    <p>Click the button below to add a new event.</p>
                </div>
            )}
        </div>
      </ScrollArea>
      
      <Button 
        onClick={handleOpenAddDialog} 
        className="fixed bottom-20 right-4 md:bottom-8 md:right-8 h-14 w-14 rounded-full shadow-lg z-50 bg-accent/80 dark:bg-accent/80 backdrop-blur-sm border border-white/20 hover:bg-accent dark:hover:bg-accent"
        size="icon"
        aria-label="Add schedule item"
      >
        <PlusCircle className="h-6 w-6" />
      </Button>

      <AddScheduleDialog
        isOpen={isDialogOpen}
        setIsOpen={setIsDialogOpen}
        schedule={schedule}
        setSchedule={setSchedule}
        editingItem={editingItem}
        setEditingItem={setEditingItem}
      />
    </div>
  );
}
