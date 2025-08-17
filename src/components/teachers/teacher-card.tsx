
'use client';

import { TeacherItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, MapPin, Mail, Phone, BookOpen } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface TeacherCardProps {
    teacher: TeacherItem;
    onEdit: (teacher: TeacherItem) => void;
    onDelete: (id: string) => void;
}

export function TeacherCard({ teacher, onEdit, onDelete }: TeacherCardProps) {

  const handleEditClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onEdit(teacher);
  };
  
  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(teacher.id);
  };

  const getInitials = (name: string) => {
      const names = name.split(' ');
      if (names.length > 1) {
          return `${names[0][0]}${names[names.length - 1][0]}`;
      }
      return name.substring(0, 2);
  }

  return (
    <Card className="flex flex-col h-full transition-all duration-200">
      <CardHeader className="flex flex-row items-center gap-4">
        <Avatar className="w-12 h-12">
            <AvatarImage src={teacher.avatarUrl || `https://api.dicebear.com/8.x/initials/svg?seed=${teacher.name}`} alt={teacher.name} className="object-cover" />
            <AvatarFallback>{getInitials(teacher.name)}</AvatarFallback>
        </Avatar>
        <div>
            <CardTitle className="text-lg">{teacher.name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center text-sm text-muted-foreground">
            <MapPin className="mr-2 h-4 w-4" />
            <span>Room: {teacher.room}</span>
        </div>
        {teacher.email && (
            <div className="flex items-center text-sm text-muted-foreground">
                <Mail className="mr-2 h-4 w-4" />
                <a href={`mailto:${teacher.email}`} className="hover:underline">{teacher.email}</a>
            </div>
        )}
        {teacher.phone && (
             <div className="flex items-center text-sm text-muted-foreground">
                <Phone className="mr-2 h-4 w-4" />
                <a href={`tel:${teacher.phone}`} className="hover:underline">{teacher.phone}</a>
            </div>
        )}
         {teacher.subjects && teacher.subjects.length > 0 && (
             <div className="flex items-start text-sm text-muted-foreground">
                <BookOpen className="mr-2 h-4 w-4 mt-0.5 shrink-0" />
                <div className="flex flex-wrap gap-1.5">
                    {teacher.subjects.map(subject => (
                        <Badge key={subject} variant="secondary">{subject}</Badge>
                    ))}
                </div>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end items-center">
        <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleEditClick}>
                <Edit className="h-4 w-4" />
                <span className="sr-only">Edit Teacher</span>
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDeleteClick}>
                <Trash2 className="h-4 w-4" />
                <span className="sr-only">Delete Teacher</span>
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
