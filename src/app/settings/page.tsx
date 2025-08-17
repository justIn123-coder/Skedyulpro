
'use client';

import { SettingsView } from "@/components/settings/settings-view";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function SettingsPage({ params, searchParams }: { params: any, searchParams: any }) {
    const router = useRouter();

    return (
        <div className="flex flex-col h-full">
            <header className="p-4 border-b flex items-center justify-between relative">
                 <Button 
                    variant="ghost" 
                    size="icon" 
                    className="md:left-4" 
                    onClick={() => router.back()}
                    aria-label="Go back"
                >
                    <ChevronLeft className="w-6 h-6" />
                </Button>
                <h1 className="text-xl font-bold font-headline absolute left-1/2 -translate-x-1/2">Settings</h1>
                {/* Empty div for spacing to keep title centered */}
                <div></div>
            </header>
            <main className="flex-1 p-4 overflow-auto">
                <SettingsView />
            </main>
        </div>
    );
}
