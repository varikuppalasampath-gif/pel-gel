
import React from 'react';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import AppSidebar from './AppSidebar';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const pageTitle = {
    '/dashboard': 'Overview',
    '/staff': 'Employees',
    '/users': 'Users',
    '/reports': 'Reports',
    '/payroll': 'Payroll',
    '/settings': 'Settings',
    '/incentives/add': 'Production entry',
    '/incentives/add-allowance': 'Allowance entry',
    '/incentives/add-general': 'General incentive',
    '/incentives/view-allowance': 'Record explorer',
    '/master/building': 'Buildings',
    '/master/norms': 'Production norms',
    '/master/shift': 'Shifts',
    '/master/allowance': 'Allowance rules',
    '/master/bulk-upload': 'Bulk upload',
  }[pathname] || 'Workspace';

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-slate-50">
        <AppSidebar />
        <SidebarInset className="min-w-0 flex-1 bg-slate-50">
          <header className="app-topbar">
            <div className="flex min-w-0 items-center gap-3">
              <SidebarTrigger className="rounded-lg text-slate-600 hover:bg-slate-100" />
              <div className="min-w-0">
                <p className="hidden text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-slate-400 sm:block">
                  Premier Explosives
                </p>
                <p className="truncate text-sm font-semibold text-slate-800">{pageTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
                  <div className="hidden text-right sm:block">
                    <p className="text-sm font-semibold leading-5 text-slate-800">{user.username}</p>
                    <p className="text-xs capitalize leading-4 text-slate-500">{user.role}</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700 ring-1 ring-blue-100">
                    {user.username[0].toUpperCase()}
                  </div>
                </div>
              )}
            </div>
          </header>
          <main className="min-h-[calc(100vh-4.25rem)] flex-1 overflow-auto">
            {children}
          </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
