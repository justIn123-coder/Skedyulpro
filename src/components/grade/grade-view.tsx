
'use client';

import { useMemo, useState, useEffect } from 'react';
import { GradeItem } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, TrendingUp, Star, Lightbulb, Sparkles, Loader2, Save, Book, PlusCircle } from 'lucide-react';
import { Badge } from '../ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { runSuggestGradeImprovement } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { v4 as uuidv4 } from 'uuid';
import { Input } from '../ui/input';
import { Label } from '../ui/label';

interface GradeViewProps {
    grades: GradeItem[];
    setGrades: React.Dispatch<React.SetStateAction<GradeItem[]>>;
    subjects: string[];
    setEditingGrade: (grade: GradeItem | null) => void;
    setIsDialogOpen: (isOpen: boolean) => void;
}

interface GradeInput {
    subject: string;
    grade: string;
    credits: string;
}

export function GradeView({ grades, setGrades, subjects, setEditingGrade, setIsDialogOpen }: GradeViewProps) {
    const { toast } = useToast();
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isGenerating, setIsGenerating] = useState(false);
    const [gradeInputs, setGradeInputs] = useState<GradeInput[]>([]);

    useEffect(() => {
        const allSubjects = [...new Set([...subjects, ...grades.map(g => g.subject)])];

        const initialInputs = allSubjects.map(subject => {
            const existingGrade = grades.find(g => g.subject === subject);
            return {
                subject,
                grade: existingGrade ? String(existingGrade.grade) : '',
                credits: existingGrade ? String(existingGrade.credits) : '3',
            };
        });
        setGradeInputs(initialInputs);
    }, [subjects, grades]);

    const handleInputChange = (index: number, field: 'grade' | 'credits', value: string) => {
        const newInputs = [...gradeInputs];
        newInputs[index] = { ...newInputs[index], [field]: value };
        setGradeInputs(newInputs);
    };

    const handleSaveGrades = () => {
        const newGrades: GradeItem[] = gradeInputs
            .map(input => {
                const grade = parseFloat(input.grade);
                const credits = parseInt(input.credits, 10);
                if (!isNaN(grade) && !isNaN(credits)) {
                    const existingGrade = grades.find(g => g.subject === input.subject);
                    return {
                        id: existingGrade?.id || uuidv4(),
                        subject: input.subject,
                        grade,
                        credits,
                        semester: existingGrade?.semester || 'First',
                    };
                }
                return null;
            })
            .filter((g): g is GradeItem => g !== null);
        
        setGrades(newGrades);
        
        toast({
            title: 'Grades Saved',
            description: 'Your grade summary has been updated.',
        });
    };

    const handleDeleteGrade = (subjectToDelete: string) => {
        setGrades(currentGrades => currentGrades.filter(g => g.subject !== subjectToDelete));
        setGradeInputs(currentInputs => currentInputs.filter(i => i.subject !== subjectToDelete));
    };

     const handleEditGrade = (subjectToEdit: string) => {
        const grade = grades.find(g => g.subject === subjectToEdit);
        if (grade) {
            setEditingGrade(grade);
            setIsDialogOpen(true);
        }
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
    
    const chartData = useMemo(() => {
        return grades.map(g => ({ name: g.subject, grade: g.grade }));
    }, [grades]);

    const lowestGrade = useMemo(() => {
        if (grades.length === 0) return null;
        return grades.reduce((max, grade) => (grade.grade > max.grade ? grade : max), grades[0]);
    }, [grades]);
    
    const highestGrade = useMemo(() => {
        if (grades.length === 0) return null;
        return grades.reduce((min, grade) => (grade.grade < min.grade ? grade : min), grades[0]);
    }, [grades]);

    const handleGenerateSuggestions = async () => {
        if (!lowestGrade) return;
        setIsGenerating(true);
        setSuggestions([]);
        try {
            const result = await runSuggestGradeImprovement({
                subject: lowestGrade.subject,
                grade: String(lowestGrade.grade),
            });
            setSuggestions(result.suggestions);
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not generate suggestions. Please try again.',
            });
        } finally {
            setIsGenerating(false);
        }
    };

    if (subjects.length === 0 && grades.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                <Book className="w-12 h-12 mb-4" />
                <p className="text-lg font-semibold">No subjects or grades found.</p>
                <p>Add subjects to your timetable or add a grade to get started.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Calculated GWA</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{gwa.toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground">Based on currently entered grades</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Highest Saved Grade</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{highestGrade?.grade.toFixed(2) || 'N/A'}</div>
                        <p className="text-xs text-muted-foreground">{highestGrade ? `in ${highestGrade.subject}`: 'No saved grades yet'}</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">Lowest Saved Grade</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground -scale-y-100" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{lowestGrade?.grade.toFixed(2) || 'N/A'}</div>
                        <p className="text-xs text-muted-foreground">{lowestGrade ? `in ${lowestGrade.subject}`: 'No saved grades yet'}</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Enter Your Grades</CardTitle>
                    <CardDescription>Input your grades for each subject. Click save to update your summary and chart.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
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
                            <div className="flex gap-1 self-end md:self-center">
                                <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleEditGrade(input.subject)} disabled={!grades.some(g => g.subject === input.subject)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => handleDeleteGrade(input.subject)} disabled={!grades.some(g => g.subject === input.subject)}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                    <Button onClick={handleSaveGrades} className="w-full md:w-auto">
                        <Save className="mr-2 h-4 w-4" /> Save Grades
                    </Button>
                </CardContent>
            </Card>

            {grades.length > 0 && (
                <>
                    <Card>
                        <CardHeader>
                            <CardTitle>Saved Grade Distribution</CardTitle>
                            <CardDescription>A visual overview of your saved grades per subject.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ResponsiveContainer width="100%" height={300}>
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} interval={0} stroke="hsl(var(--muted-foreground))" fontSize={12} />
                                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} reversed={true} domain={['dataMin', 'dataMax']} />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'hsl(var(--background))',
                                            borderColor: 'hsl(var(--border))',
                                        }}
                                    />
                                    <Bar dataKey="grade" radius={[4, 4, 0, 0]}>
                                        {chartData.map((entry, index) => {
                                            let color = "hsl(var(--primary))";
                                            if (entry.name === lowestGrade?.subject) color = "hsl(var(--destructive))";
                                            if (entry.name === highestGrade?.subject) color = "hsl(var(--accent))";
                                            return <Cell key={`cell-${index}`} fill={color} />;
                                        })}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary w-5 h-5" /> AI Improvement Suggestions</CardTitle>
                            <CardDescription>Get personalized advice on how to improve your lowest grade.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {lowestGrade && (
                                <Button onClick={handleGenerateSuggestions} disabled={isGenerating}>
                                    {isGenerating ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/> Generating...</> : <><Lightbulb className="mr-2 h-4 w-4"/> Suggest how to improve in {lowestGrade.subject}</>}
                                </Button>
                            )}
                        
                            {suggestions.length > 0 && (
                                <Alert className="border-primary/50">
                                    <AlertTitle className="font-semibold">Here are some suggestions for {lowestGrade?.subject}:</AlertTitle>
                                    <AlertDescription>
                                        <ul className="list-disc pl-5 space-y-2 mt-2">
                                            {suggestions.map((s, i) => <li key={i}>{s}</li>)}
                                        </ul>
                                    </AlertDescription>
                                </Alert>
                            )}
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
