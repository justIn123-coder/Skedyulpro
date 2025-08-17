// src/components/dashboard/dashboard-view.tsx
'use client';

import { useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, daysOfWeek } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScheduleItemCard } from '@/components/timetable/schedule-item-card';
import { getDay, parse, format, addDays, isToday, isTomorrow, isAfter } from 'date-fns';

export function DashboardView() {
  const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
  const [todayEvents, setTodayEvents] = useState<ScheduleItem[]>([]);
  const [tomorrowEvents, setTomorrowEvents] = useState<ScheduleItem[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<ScheduleItem[]>([]);
  
  // These are client-side only operations
  useEffect(() => {
    const now = new Date();
    const currentDayIndex = getDay(now); // Sunday is 0, Monday is 1...
    const currentDayName = daysOfWeek[(currentDayIndex + 6) % 7]; // Adjust to match our daysOfWeek array (Monday starts)

    const today = schedule
      .filter(item => item.day === currentDayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const tomorrowDayIndex = (currentDayIndex + 1) % 7;
    const tomorrowDayName = daysOfWeek[(tomorrowDayIndex + 6) % 7];
    const tomorrow = schedule
      .filter(item => item.day === tomorrowDayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    const upcomingDays: ScheduleItem['day'][] = [];
    for (let i = 2; i < 7; i++) {
        const dayIndex = (currentDayIndex + i) % 7;
        upcomingDays.push(daysOfWeek[(dayIndex + 6) % 7]);
    }
    
    const upcoming = schedule
        .filter(item => upcomingDays.includes(item.day))
        .sort((a, b) => {
            const dayComparison = daysOfWeek.indexOf(a.day) - daysOfWeek.indexOf(b.day);
            if (dayComparison !== 0) return dayComparison;
            return a.startTime.localeCompare(b.startTime);
        });

    setTodayEvents(today);
    setTomorrowEvents(tomorrow);
    setUpcomingEvents(upcoming);

  }, [schedule]);


  const handleDelete = (id: string) => {
    setSchedule(schedule.filter((item) => item.id !== id));
  };
  
  // We won't implement edit here as it requires dialogs and state management that belongs in the timetable view.
  const handleEdit = (item: ScheduleItem) => {
    // For now, we can just log this. A full implementation would open the edit dialog.
    console.log("Editing is best done from the Timetable view.", item);
  };

  const renderEventList = (events: ScheduleItem[], title: string, subtitle: string) => (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{subtitle}</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        {events.length > 0 ? (
          events.map(item => (
            <ScheduleItemCard key={item.id} item={item} onDelete={handleDelete} onEdit={handleEdit} />
          ))
        ) : (
          <p className="text-sm text-muted-foreground">No events scheduled.</p>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {renderEventList(todayEvents, 'Today', format(new Date(), 'eeee, MMMM do'))}
      {renderEventList(tomorrowEvents, 'Tomorrow', format(addDays(new Date(), 1), 'eeee, MMMM do'))}
      {renderEventList(upcomingEvents, 'Upcoming this week', 'The rest of your scheduled events.')}
    </div>
  );
}
