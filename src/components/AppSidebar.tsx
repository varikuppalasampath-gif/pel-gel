import React from 'react';
import {
  BarChart3,
  ChevronDown,
  Factory,
  FileText,
  Home,
  LogOut,
  Settings,
  Users,
  WalletCards,
} from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const AppSidebar = () => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { hasAccess, logout } = useAuth();
  const { isMobile, setOpenMobile, state } = useSidebar();
  const [openGroup, setOpenGroup] = React.useState<string | null>(null);
  const isCollapsed = state === 'collapsed' && !isMobile;

  React.useEffect(() => {
    setOpenMobile(false);
    setOpenGroup(null);
  }, [pathname, setOpenMobile]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navClass = (active: boolean) =>
    `h-10 rounded-lg border-l-[3px] px-3 pl-[9px] text-sm transition-colors ${
      active
        ? 'border-l-[#c81e2b] bg-white/10 text-white hover:bg-white/10 data-[active=true]:bg-white/10 data-[active=true]:text-white data-[state=open]:hover:bg-white/10'
        : 'border-l-transparent text-slate-300 hover:bg-white/5 hover:text-white'
    }`;

  const subNavClass = (active: boolean) =>
    `h-9 rounded-lg border-l-[3px] px-3 pl-[9px] text-[0.82rem] ${
      active
        ? 'border-l-[#c81e2b] bg-white/10 font-medium text-white hover:bg-white/10 data-[active=true]:bg-white/10 data-[active=true]:text-white'
        : 'border-l-transparent text-slate-400 hover:bg-white/5 hover:text-slate-100'
    }`;

  const groups = [
    {
      title: 'Incentives',
      icon: FileText,
      module: 'incentives',
      active: pathname.startsWith('/incentives/'),
      links: [
        { title: 'Production entry', url: '/incentives/add' },
        { title: 'Allowance entry', url: '/incentives/add-allowance' },
        { title: 'General incentive', url: '/incentives/add-general' },
        { title: 'Record explorer', url: '/incentives/view-allowance' },
      ],
    },
    {
      title: 'Master data',
      icon: Factory,
      module: 'master_data',
      active: pathname.startsWith('/master/') || pathname === '/staff',
      links: [
        { title: 'Employees', url: '/staff' },
        { title: 'Buildings', url: '/master/building' },
        { title: 'Production norms', url: '/master/norms' },
        { title: 'Shifts', url: '/master/shift' },
        { title: 'Allowance rules', url: '/master/allowance' },
        { title: 'Bulk upload', url: '/master/bulk-upload' },
      ],
    },
  ];

  return (
    <Sidebar collapsible="icon" className="border-r-0">
      <SidebarHeader className="bg-transparent px-4 pb-4 pt-5 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:px-1">
        <div className="flex w-full items-center overflow-hidden group-data-[collapsible=icon]:hidden">
          <img
            src="/pel-logo-dark.png"
            alt="Premier Explosives Limited"
            className="h-28 w-full object-contain object-left"
          />
        </div>
        <div className="hidden h-24 w-10 items-center justify-center group-data-[collapsible=icon]:flex">
          <img
            src="/pel-rocket.png"
            alt=""
            className="h-24 w-auto object-contain"
          />
        </div>
      </SidebarHeader>

      <SidebarContent className="bg-transparent text-slate-200">
        <SidebarGroup className="px-3 pt-3">
          <SidebarGroupLabel className="px-3 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-slate-500">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {hasAccess('dashboard') && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/dashboard'} className={navClass(pathname === '/dashboard')}>
                    <NavLink to="/dashboard">
                      <Home className="h-4 w-4" />
                      <span>Overview</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}

              {groups.map((group) => {
                if (!hasAccess(group.module)) return null;
                const Icon = group.icon;

                return (
                  <SidebarMenuItem key={group.title}>
                    {isCollapsed ? (
                      <Popover
                        open={openGroup === group.title}
                        onOpenChange={(open) => setOpenGroup(open ? group.title : null)}
                      >
                        <PopoverTrigger asChild>
                          <SidebarMenuButton
                            isActive={group.active}
                            aria-label={`Open ${group.title} menu`}
                            title={group.title}
                            className={`${navClass(group.active)} justify-center`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                          </SidebarMenuButton>
                        </PopoverTrigger>
                        <PopoverContent side="right" align="start" sideOffset={8} className="z-50 w-56 border-slate-200 bg-white p-2 text-slate-800 shadow-xl">
                          <p className="px-3 py-2 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-slate-400">
                            {group.title}
                          </p>
                          <div className="space-y-1">
                            {group.links.map((link) => (
                              <NavLink
                                key={link.url}
                                to={link.url}
                                onClick={() => setOpenGroup(null)}
                                className={`block rounded-md px-3 py-2 text-sm transition-colors ${
                                  pathname === link.url
                                    ? 'bg-rose-50 font-semibold text-rose-800'
                                    : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950'
                                }`}
                              >
                                {link.title}
                              </NavLink>
                            ))}
                          </div>
                        </PopoverContent>
                      </Popover>
                    ) : (
                      <Collapsible defaultOpen={group.active} className="group/collapsible">
                        <CollapsibleTrigger asChild>
                          <SidebarMenuButton
                            isActive={group.active}
                            className={`${navClass(group.active)} w-full justify-between`}
                          >
                            <span className="flex min-w-0 items-center gap-3">
                              <Icon className="h-4 w-4 shrink-0" />
                              <span>{group.title}</span>
                            </span>
                            <ChevronDown className="h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                          </SidebarMenuButton>
                        </CollapsibleTrigger>
                        <CollapsibleContent>
                          <SidebarMenuSub className="ml-5 mt-1 border-slate-700/70 pl-3">
                            {group.links.map((link) => (
                              <SidebarMenuSubItem key={link.url}>
                                <SidebarMenuSubButton asChild isActive={pathname === link.url} className={subNavClass(pathname === link.url)}>
                                  <NavLink to={link.url}>
                                    <span>{link.title}</span>
                                  </NavLink>
                                </SidebarMenuSubButton>
                              </SidebarMenuSubItem>
                            ))}
                          </SidebarMenuSub>
                        </CollapsibleContent>
                      </Collapsible>
                    )}
                  </SidebarMenuItem>
                );
              })}

              {hasAccess('users') && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/users'} className={navClass(pathname === '/users')}>
                    <NavLink to="/users">
                      <Users className="h-4 w-4" />
                      <span>Users</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}

              {hasAccess('reports') && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/reports'} className={navClass(pathname === '/reports')}>
                    <NavLink to="/reports">
                      <BarChart3 className="h-4 w-4" />
                      <span>Reports</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}

              {hasAccess('payroll') && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/payroll'} className={navClass(pathname === '/payroll')}>
                    <NavLink to="/payroll">
                      <WalletCards className="h-4 w-4" />
                      <span>Payroll</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}

              {hasAccess('settings') && (
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={pathname === '/settings'} className={navClass(pathname === '/settings')}>
                    <NavLink to="/settings">
                      <Settings className="h-4 w-4" />
                      <span>Settings</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="bg-transparent px-3 pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={handleLogout} className="h-10 rounded-lg px-3 text-sm text-slate-400 hover:bg-rose-500/10 hover:text-rose-200">
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
};

export default AppSidebar;
