
import { DashboardView } from "@/components/dashboard/dashboard-view";

export default function Home({ params, searchParams }: { params: any, searchParams: any }) {
  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h1 className="text-2xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground">A summary of your upcoming schedule.</p>
      </header>
      <main className="flex-1 p-4 overflow-auto bg-muted/40">
        <DashboardView />
      </main>
    </div>
  );
}
