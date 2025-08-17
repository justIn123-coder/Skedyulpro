

export interface ScheduleItem {
  id: string;
  subject: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  date?: string; // YYYY-MM-DD for specific events
  details?: string;
  room?: string;
  teacher?: string;
  semester: 'First' | 'Second';
  notes?: string;
  color: string;
}

export const daysOfWeek: ScheduleItem['day'][] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const semesters: ScheduleItem['semester'][] = ['First', 'Second'];

export interface TaskItem {
    id: string;
    title: string;
    description?: string;
    dueDate?: string; // YYYY-MM-DD
    priority: 'Low' | 'Medium' | 'High';
    completed: boolean;
    subject?: string; // Link to a schedule subject
}

export const taskPriorities: TaskItem['priority'][] = ['Low', 'Medium', 'High'];

export interface TeacherItem {
    id: string;
    name: string;
    room: string;
    subjects: string[];
    email?: string;
    phone?: string;
    avatarUrl?: string | null;
}

export interface GradeItem {
    id: string;
    subject: string;
    grade: number;
    credits: number;
    semester: 'First' | 'Second';
}
