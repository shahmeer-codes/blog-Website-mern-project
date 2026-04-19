import React from 'react';
import AdminSidebar from '../components/admin/AdminSidebar';
import DashboardNavbar from '../components/dashboard/DashboardNavbar';
import { SidebarProvider } from '../context/SidebarContext';

const AdminLayout = ({ children }) => {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
        <AdminSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <DashboardNavbar />
          <main className="flex-1 p-6 md:p-10 overflow-y-auto">
            <div className="max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AdminLayout;
