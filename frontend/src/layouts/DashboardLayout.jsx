import React from 'react';
import UserSidebar from '../components/dashboard/UserSidebar';
import DashboardNavbar from '../components/dashboard/DashboardNavbar';
import { SidebarProvider, useSidebar } from '../context/SidebarContext';

const DashboardLayoutContent = ({ children }) => {
  const { isOpen } = useSidebar();
  
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <UserSidebar />
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isOpen ? 'ml-0' : 'ml-0'}`}>
        <DashboardNavbar />
        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-[1600px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const DashboardLayout = ({ children }) => {
  return (
    <SidebarProvider>
      <DashboardLayoutContent>{children}</DashboardLayoutContent>
    </SidebarProvider>
  );
};

export default DashboardLayout;
