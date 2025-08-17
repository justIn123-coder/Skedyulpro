
'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import type { ScheduleItem } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Clock, StickyNote, User, MapPin, Info, BookOpen, ChevronDown, Hourglass, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { differenceInMinutes, parse, format, differenceInSeconds, isPast, isFuture } from 'date-fns';

interface ScheduleItemCardProps {
  item: ScheduleItem;
  onEdit: (item: ScheduleItem) => void;
  onDelete: (id: string) => void;
}

const formatDuration = (minutes: number) => {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    let result = '';
    if (h > 0) result += `${h}h `;
    if (m > 0) result += `${m}m`;
    return result.trim();
}

const formatCountdown = (seconds: number) => {
    if (seconds < 0) return '00:00:00';
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    
    if (h !== '00') {
      return `${h}:${m}:${s}`;
    }
    return `${m}:${s}`;
}

const statusDisplay = (status: 'upcoming' | 'in-progress' | 'done', countdown: string) => {
  switch(status) {
      case 'upcoming': return <p className="font-mono font-semibold text-xs tracking-tighter">{countdown}</p>;
      case 'in-progress': return (
          <div className="flex items-center gap-1 font-semibold text-xs">
              <Hourglass className="w-3.5 h-3.5"/>
              <span>In Progress</span>
          </div>
      )
      case 'done': return (
          <div className="flex items-center gap-1 font-semibold text-xs">
              <CheckCircle className="w-3.5 h-3.5"/>
              <span>Done</span>
          </div>
      )
  }
}

export function ScheduleItemCard({ item, onEdit, onDelete }: ScheduleItemCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<'upcoming' | 'in-progress' | 'done'>('upcoming');
  const [countdown, setCountdown] = useState('');
  const [remainingTime, setRemainingTime] = useState('');
  const [progressColor, setProgressColor] = useState('#77A1D3'); // Muted Blue for upcoming
  const [notificationPermission, setNotificationPermission] = useState('default');
  
  const startingSoonNotified = useRef(false);
  const finishedNotified = useRef(false);

  useEffect(() => {
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }
  }, []);

  const playSound = (type: 'start' | 'end') => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.5, audioContext.currentTime + 0.05);

    if (type === 'start') {
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime); // A4
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime + 0.1);
    } else {
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);
      oscillator.frequency.setValueAtTime(440, audioContext.currentTime + 0.1);
    }

    oscillator.start(audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + 0.5);
    oscillator.stop(audioContext.currentTime + 0.5);
  };


  const showNotification = (title: string, body: string, type: 'start' | 'end') => {
    if (notificationPermission === 'granted') {
      // Use service worker to show notification if available, otherwise fallback
      if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
        navigator.serviceWorker.ready.then(registration => {
          registration.showNotification(title, { body });
        });
      } else {
        // Fallback for environments without a service worker
        try {
          new Notification(title, { body });
        } catch (e) {
            console.error('Error showing notification:', e)
        }
      }
      playSound(type);
    }
  };

  const durationMinutes = useMemo(() => {
    if (!item.startTime || !item.endTime) return 0;
    const start = parse(item.startTime, 'HH:mm', new Date());
    const end = parse(item.endTime, 'HH:mm', new Date());
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return 0;
    return differenceInMinutes(end, start);
}, [item.startTime, item.endTime]);


  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      // We have to set a date, so we use today. This is fine because we only care about time diffs.
      const startTime = parse(item.startTime, 'HH:mm', now);
      const endTime = parse(item.endTime, 'HH:mm', now);

      if (isNaN(startTime.getTime()) || isNaN(endTime.getTime())) {
          clearInterval(timer);
          return;
      }
      
      const totalDurationSecs = differenceInSeconds(endTime, startTime);
      const secondsUntilStart = differenceInSeconds(startTime, now);
      const secondsSinceStart = differenceInSeconds(now, startTime);
      const secondsUntilEnd = differenceInSeconds(endTime, now);

       // Notification logic
      if (secondsUntilStart > 0 && secondsUntilStart <= 10 && !startingSoonNotified.current) {
        showNotification(`${item.subject} starting soon!`, `Your session starts in 10 seconds.`, 'start');
        startingSoonNotified.current = true;
      }

      if (isFuture(startTime)) {
        setStatus('upcoming');
        setProgress(0);
        setCountdown(formatCountdown(secondsUntilStart));
        setRemainingTime('');
        setProgressColor('#77A1D3'); // Muted Blue
      } else if (isPast(endTime)) {
        if (!finishedNotified.current) {
          showNotification(`${item.subject} finished!`, `Your session has ended.`, 'end');
          finishedNotified.current = true;
        }
        setStatus('done');
        setProgress(100);
        setCountdown('Done');
        setRemainingTime('');
        setProgressColor('#E57373'); // Red
        clearInterval(timer);
      } else { // In progress
        setStatus('in-progress');
        const elapsedPercentage = totalDurationSecs > 0 ? Math.min(100, (secondsSinceStart / totalDurationSecs) * 100) : 0;
        setProgress(elapsedPercentage);
        setCountdown('In Progress');
        setRemainingTime(formatCountdown(secondsUntilEnd));
        setProgressColor('#81C784'); // Green
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [item.startTime, item.endTime, item.subject, notificationPermission]);


  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(item);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(item.id);
  };

  const safeProgress = Number.isNaN(progress) ? 0 : progress;

  const formatTime12h = (time: string) => {
    if (!time) return '';
    const date = parse(time, 'HH:mm', new Date());
    if (isNaN(date.getTime())) return time; // Fallback for invalid time
    return format(date, 'h:mm a');
  }

  return (
    <div
      className="rounded-lg flex text-white shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden"
      style={{ backgroundColor: item.color }}
    >
        <div className="p-2 w-28 flex flex-col items-center justify-center text-center bg-black bg-opacity-20 shrink-0">
           <div className="mb-1">{statusDisplay(status, countdown)}</div>
           <div className="relative w-24 h-24 flex items-center justify-center text-center">
              <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 100 100">
                  <circle
                      className="text-white/20"
                      stroke="currentColor"
                      strokeWidth={5}
                      fill="transparent"
                      r={38}
                      cx="50"
                      cy="50"
                  />
                  <circle
                      className="transition-all duration-500"
                      stroke={progressColor}
                      strokeWidth={5}
                      strokeLinecap="round"
                      fill="transparent"
                      r={38}
                      cx="50"
                      cy="50"
                      style={{
                          strokeDasharray: 2 * Math.PI * 38,
                          strokeDashoffset: (2 * Math.PI * 38) - (safeProgress / 100) * (2 * Math.PI * 38),
                          transform: 'rotate(-90deg)',
                          transformOrigin: '50% 50%',
                      }}
                  />
              </svg>
              <div className="z-10 flex flex-col items-center">
                  {status === 'in-progress' ? (
                    <>
                      <p className="text-xs opacity-80">Remaining</p>
                      <p className="font-bold text-sm font-mono">{remainingTime}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-xs opacity-80">Duration</p>
                      <p className="font-bold text-sm">{formatDuration(durationMinutes)}</p>
                    </>
                  )}
              </div>
            </div>
           <p className="text-xs opacity-80 mt-1">{status === 'upcoming' ? 'Starts In' : 'Status'}</p>
        </div>
        <div
            className="p-3 flex flex-col h-full flex-grow cursor-pointer min-w-0"
            onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="flex-grow space-y-1">
                <div className="flex justify-between items-start">
                    <h3 className="font-bold text-base break-words pr-2">{item.subject}</h3>
                    <ChevronDown className={cn("w-5 h-5 shrink-0 transition-transform duration-300", isExpanded && "rotate-180")} />
                </div>
                <p className="text-xs flex items-center gap-1.5 opacity-90">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                {formatTime12h(item.startTime)} - {formatTime12h(item.endTime)}
                </p>

                {isExpanded && (
                <div className="space-y-1.5 pt-2">
                    {item.details && (
                    <p className="text-xs flex items-start gap-1.5 opacity-90">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span className="break-words">{item.details}</span>
                    </p>
                    )}
                    {item.room && <p className="text-xs flex items-start gap-1.5 opacity-90">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="break-words">{item.room}</span>
                    </p>}
                    {item.teacher && <p className="text-xs flex items-start gap-1.5 opacity-90">
                    <User className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span className="break-words">{item.teacher}</span>
                    </p>}
                    <p className="text-xs flex items-center gap-1.5 opacity-90">
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{item.semester} Semester</span>
                    </p>
                    {item.notes && (
                    <p className="text-xs flex items-start gap-1.5 opacity-90 mt-2">
                        <StickyNote className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        <span className="break-words max-w-full">{item.notes}</span>
                    </p>
                    )}
                </div>
                )}
            </div>

            <div className={cn("flex justify-end gap-1 mt-2 transition-all", isExpanded ? "opacity-100 h-auto" : "opacity-0 h-0 overflow-hidden")}>
                <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-white hover:bg-white/20"
                onClick={handleEditClick}
                >
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit</span>
                </Button>
                <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-white hover:bg-white/20"
                onClick={handleDeleteClick}
                >
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete</span>
                </Button>
            </div>
        </div>
    </div>
  );
}
