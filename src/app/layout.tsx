import type { Metadata } from 'next';
import './globals.css';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { MainSidebar } from '@/components/layout/main-sidebar';
import { Toaster } from '@/components/ui/toaster';
import { BottomNavbar } from '@/components/layout/bottom-navbar';

export const metadata: Metadata = {
  title: 'Skedyul App',
  description: 'A modern, offline-first school planner.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:ital,wght@0,400;0,700;1,400;1,700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <SidebarProvider>
          <Sidebar>
            <MainSidebar />
          </Sidebar>
          <SidebarInset>
            <div className="pb-20 md:pb-0">{children}</div>
          </SidebarInset>
          <BottomNavbar />
        </SidebarProvider>
        <Toaster />
      </body>
    </html>
  );
}
