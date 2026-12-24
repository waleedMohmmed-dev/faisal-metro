"use client";

import { useState } from "react";
import { AdminSidebar } from "./admin-sidebar";
import { AdminHeader } from "./admin-header";

interface AdminShellProps {
  children: React.ReactNode;
  adminEmail: string;
}

export function AdminShell({ children, adminEmail }: AdminShellProps) {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F6F8] flex" dir="rtl">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block fixed inset-y-0 right-0 z-40 w-64">
        <AdminSidebar />
      </div>

      {/* Mobile Sidebar Overlay/Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsMobileSidebarOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 right-0 w-64 max-w-[85%] shadow-2xl">
            <AdminSidebar onMobileClose={() => setIsMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pr-64 flex flex-col min-h-screen">
        <AdminHeader 
          adminEmail={adminEmail} 
          onMobileToggle={() => setIsMobileSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>
    </div>
  );
}