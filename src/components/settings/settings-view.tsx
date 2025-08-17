
'use client';

import { useRef, useState, useEffect } from 'react';
import useLocalStorage from '@/hooks/use-local-storage';
import { ScheduleItem, TaskItem, TeacherItem, GradeItem } from '@/lib/types';
import { UserProfile } from '@/app/profile/page';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download, AlertTriangle, Bell, BellRing, BellOff, Trash2 } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from '../ui/badge';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { cn } from '@/lib/utils';

interface AppData {
    schedule?: ScheduleItem[];
    tasks?: TaskItem[];
    teachers?: TeacherItem[];
    grades?: GradeItem[];
    profile?: UserProfile;
    profilePic?: string | null;
    coverPhoto?: string | null;
}

export function SettingsView() {
    const [schedule, setSchedule] = useLocalStorage<ScheduleItem[]>('schedule', []);
    const [tasks, setTasks] = useLocalStorage<TaskItem[]>('tasks', []);
    const [teachers, setTeachers] = useLocalStorage<TeacherItem[]>('teachers', []);
    const [grades, setGrades] = useLocalStorage<GradeItem[]>('grades', []);
    const [profile, setProfile] = useLocalStorage<UserProfile>('userProfile', {} as UserProfile);
    const [profilePic, setProfilePic] = useLocalStorage<string | null>('profilePic', null);
    const [coverPhoto, setCoverPhoto] = useLocalStorage<string | null>('coverPhoto', null);

    const { toast } = useToast();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [notificationPermission, setNotificationPermission] = useState('default');
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        if ('Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
    }, []);

    const handleRequestPermission = () => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission().then(permission => {
                setNotificationPermission(permission);
                toast({
                    title: "Notifications Updated",
                    description: `Permission status is now: ${permission}`
                });
            });
        }
    };


    const handleExport = () => {
        try {
            const appData: AppData = { schedule, tasks, teachers, grades, profile, profilePic, coverPhoto };
            const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
                JSON.stringify(appData, null, 2)
            )}`;
            const link = document.createElement('a');
            link.href = jsonString;
            link.download = `skedyul-backup-${new Date().toISOString().split('T')[0]}.json`;
            link.click();
            toast({
                title: 'Export Successful',
                description: 'Your data has been downloaded.',
            });
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Export Failed',
                description: 'Could not export your data.',
            });
        }
    };
    
    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') {
                    throw new Error("File content is not valid text.");
                }
                const importedData: AppData = JSON.parse(text);
                
                // Be more flexible with the import
                if (importedData.schedule) setSchedule(importedData.schedule);
                if (importedData.tasks) setTasks(importedData.tasks);
                if (importedData.teachers) setTeachers(importedData.teachers);
                if (importedData.grades) setGrades(importedData.grades);
                if (importedData.profile) setProfile(importedData.profile);
                if (importedData.profilePic) setProfilePic(importedData.profilePic);
                if (importedData.coverPhoto) setCoverPhoto(importedData.coverPhoto);
                
                toast({
                    title: 'Import Successful',
                    description: `Your data has been restored.`,
                });
                
                // Force a reload to ensure all components get the new data
                setTimeout(() => window.location.reload(), 1000);

            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Import Failed',
                    description: (error as Error).message || 'The selected file is not a valid backup.',
                });
            } finally {
                if(fileInputRef.current) {
                    fileInputRef.current.value = '';
                }
            }
        };
        reader.readAsText(file);
    };

    const handleDeleteAllData = () => {
        try {
            // Clear all data from localStorage
            window.localStorage.clear();
            
            toast({
                title: 'Data Cleared',
                description: 'All your data has been successfully deleted.',
            });

            // Reload the page to reflect the changes
            setTimeout(() => window.location.reload(), 1000);

        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Deletion Failed',
                description: 'Could not delete all data.',
            });
        }
    }


    const renderPermissionStatus = () => {
        switch (notificationPermission) {
            case 'granted':
                return <Badge variant="default" className="bg-green-500 hover:bg-green-500/90"><BellRing className="mr-2 h-4 w-4" /> Allowed</Badge>;
            case 'denied':
                return <Badge variant="destructive"><BellOff className="mr-2 h-4 w-4" /> Blocked</Badge>;
            default:
                return <Badge variant="secondary"><Bell className="mr-2 h-4 w-4" /> Not Set</Badge>;
        }
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <Card>
                <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>Manage browser notifications for your schedule alerts.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isClient && 'Notification' in window ? (
                        <>
                            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                                <p className="font-medium text-sm">Notification Status</p>
                                {renderPermissionStatus()}
                            </div>
                            {notificationPermission === 'default' && (
                                <Button onClick={handleRequestPermission}>
                                    <Bell className="mr-2 h-4 w-4"/>
                                    Enable Notifications
                                </Button>
                            )}
                            {notificationPermission === 'denied' && (
                                <Alert>
                                    <AlertTriangle className="h-4 w-4" />
                                    <AlertTitle>Permissions Blocked</AlertTitle>
                                    <AlertDescription>
                                        You have blocked notifications. To receive alerts, you need to update your browser's site settings for this page.
                                    </AlertDescription>
                                </Alert>
                            )}
                             {notificationPermission === 'granted' && (
                                <Alert className="border-green-500/50 text-green-700 dark:text-green-400 [&>svg]:text-green-500">
                                    <BellRing className="h-4 w-4" />
                                    <AlertTitle className="text-green-800 dark:text-green-500">All Set!</AlertTitle>
                                    <AlertDescription>
                                        You will receive notifications for your upcoming and finished schedule items.
                                    </AlertDescription>
                                </Alert>
                            )}
                        </>
                    ) : (
                        <p className="text-sm text-muted-foreground">Notifications are not supported in this browser.</p>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Data Management</CardTitle>
                    <CardDescription>Export or import all your application data. You can also delete all data.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex flex-col sm:flex-row gap-4 items-start">
                        <Button onClick={handleExport} className="w-full sm:w-auto">
                            <Download className="mr-2 h-4 w-4" />
                            Export Data
                        </Button>
                        <Button onClick={handleImportClick} variant="outline" className="w-full sm:w-auto">
                            <Upload className="mr-2 h-4 w-4" />
                            Import Data
                        </Button>
                        <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                            accept=".json"
                            className="hidden"
                        />
                         <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" className="w-full sm:w-auto sm:ml-auto">
                                    <Trash2 className="mr-2 h-4 w-4" />
                                    Delete All Data
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete all
                                    your schedule, tasks, teachers, and profile data from your device.
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteAllData}>
                                    Yes, delete everything
                                </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    </div>
                     <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Warning</AlertTitle>
                        <AlertDescription>
                            Importing a file will overwrite all your current data. Make sure to export first if you want to keep it. Deleting data is irreversible.
                        </AlertDescription>
                    </Alert>
                </CardContent>
            </Card>
        </div>
    );
}
