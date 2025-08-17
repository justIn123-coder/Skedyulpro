
'use client';

import { useMemo, useState, useEffect } from 'react';
import { GradeItem, ScheduleItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, TrendingUp } from 'lucide-react';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface GradeCalculatorViewProps {
    subjects: string[];
}

interface GradeInput {
    subject: string;
    grade: string;
    credits: string;
}

export function GradeCalculatorView({ subjects }: GradeCalculatorViewProps) {
    const [gradeInputs, setGradeInputs] = useState<GradeInput[]>([]);

    useEffect(() => {
        const initialInputs = subjects.map(subject => ({
            subject,
            grade: '',
            credits: '3',
        }));
        setGradeInputs(initialInputs);
    }, [subjects]);

    const handleInputChange = (index: number, field: 'grade' | 'credits', value: string) => {
        const newInputs = [...gradeInputs];
        newInputs[index][field] = value;
        setGradeInputs(newInputs);
    };

    const handleRemoveSubject = (index: number) => {
        const newInputs = [...gradeInputs];
        newInputs.splice(index, 1);
        setGradeInputs(newInputs);
    };
    
    const gwa = useMemo(() => {
        const validGrades = gradeInputs.filter(
            (input) => {
                const grade = parseFloat(input.grade);
                const credits = parseFloat(input.credits);
                return !isNaN(grade) && !isNaN(credits) && credits > 0;
            }
        );

        if (validGrades.length === 0) return 0;
        
        const totalWeightedGrade = validGrades.reduce((acc, input) => {
            const grade = parseFloat(input.grade);
            const credits = parseFloat(input.credits);
            return acc + grade * credits;
        }, 0);
        
        const totalCredits = validGrades.reduce((acc, input) => acc + parseFloat(input.credits), 0);

        return totalCredits > 0 ? totalWeightedGrade / totalCredits : 0;
    }, [gradeInputs]);

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>GPA Calculator</CardTitle>
                        <CardDescription>Enter your grades and credits to see your GPA.</CardDescription>
                    </div>
                     <Card className="p-3 w-auto text-center">
                        <p className="text-sm font-medium text-muted-foreground">Calculated GPA</p>
                        <p className="text-2xl font-bold">{gwa.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">Updates in real-time</p>
                    </Card>
                </div>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {gradeInputs.map((input, index) => (
                        <div key={input.subject} className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-4 p-3 border rounded-lg">
                            <div className="flex-1 font-medium w-full md:w-auto">{input.subject}</div>
                            <div className="flex w-full md:w-auto gap-2">
                                <div className="flex-1 space-y-1">
                                    <Label htmlFor={`grade-${index}`} className="text-xs">Grade</Label>
                                    <Input
                                        id={`grade-${index}`}
                                        type="number"
                                        placeholder="e.g. 1.25"
                                        value={input.grade}
                                        onChange={(e) => handleInputChange(index, 'grade', e.target.value)}
                                        className="text-center w-full"
                                        step="0.01"
                                    />
                                </div>
                                <div className="flex-1 space-y-1">
                                    <Label htmlFor={`credits-${index}`} className="text-xs">Credits</Label>
                                    <Input
                                        id={`credits-${index}`}
                                        type="number"
                                        placeholder="e.g. 3"
                                        value={input.credits}
                                        onChange={(e) => handleInputChange(index, 'credits', e.target.value)}
                                        className="text-center w-full"
                                    />
                                </div>
                            </div>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive self-end md:self-center" onClick={() => handleRemoveSubject(index)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    ))}
                </div>
                <div className="mt-6 text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">How does it work?</h4>
                    <p>Enter your grades (e.g., 1.25, 2.0) and the corresponding credits for each subject to calculate your General Weighted Average (GWA).</p>
                </div>
            </CardContent>
        </Card>
    );
}
