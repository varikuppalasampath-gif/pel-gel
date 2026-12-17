import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/use-toast';
import { API_CONFIG } from '@/config/api';
import { ArrowRight, Building2, CalendarDays, ClipboardList, Clock3, FileText, Users, Wallet } from 'lucide-react';

const Dashboard = () => {
  const [totalEmployees, setTotalEmployees] = useState<number>(0);
  const [workedYesterday, setWorkedYesterday] = useState<number>(0);
  const [totalBuildingsPlanned, setTotalBuildingsPlanned] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  const fetchEmployeeCount = async () => {
    try {
      const authToken = sessionStorage.getItem('authToken');
      console.log('Fetching employee count...');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/employeesList`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Employee count response:', data);
        console.log('Total items from API:', data.totalItems);
        setTotalEmployees(data.totalItems || 0);
      } else {
        console.error('Failed to fetch employee count:', response.status);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch employee count",
        });
      }
    } catch (error) {
      console.error('Error fetching employee count:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    }
  };

  const fetchTotalBuildingsPlanned = async () => {
    try {
      const authToken = sessionStorage.getItem('authToken');
      console.log('Fetching total buildings planned...');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/ProductionDept`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Production departments response:', data);
        setTotalBuildingsPlanned(data.data?.length || 0);
      } else {
        console.error('Failed to fetch production departments:', response.status);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch production departments",
        });
      }
    } catch (error) {
      console.error('Error fetching production departments:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    }
  };

  const fetchWorkedYesterday = async () => {
    try {
      const authToken = sessionStorage.getItem('authToken');
      
      // Calculate yesterday's date
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayDate = yesterday.toISOString().split('T')[0]; // Format: YYYY-MM-DD
      
      console.log('Fetching worked yesterday count for date:', yesterdayDate);
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/getAllTimeSheets?date=${yesterdayDate}`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Timesheet response:', data);
        setWorkedYesterday(data.totalItems || data.data?.length || 0);
      } else {
        console.error('Failed to fetch timesheet data:', response.status);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch timesheet data",
        });
      }
    } catch (error) {
      console.error('Error fetching timesheet data:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployeeCount();
    fetchTotalBuildingsPlanned();
    fetchWorkedYesterday();
  }, []);

  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  }).format(new Date());

  return (
    <div className="page-shell space-y-8">
      <section className="dashboard-hero" aria-labelledby="dashboard-title">
        <div className="dashboard-hero-copy">
          <p className="dashboard-hero-kicker">Premier Explosives · Operations</p>
          <h1 id="dashboard-title" className="dashboard-hero-title">People. Production.<br />Progress.</h1>
          <p className="dashboard-hero-description">
            A clear view of your workforce and production activity, with the most-used tasks close at hand.
          </p>
          <div className="dashboard-hero-actions">
            <Link to="/incentives/add" className="dashboard-hero-primary">
              <ClipboardList className="h-4 w-4" />
              Record production
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/reports" className="dashboard-hero-secondary">
              Explore reports
            </Link>
          </div>
        </div>
        <div className="dashboard-date-card" aria-label={`Today, ${today}`}>
          <span className="dashboard-date-icon"><CalendarDays className="h-5 w-5" /></span>
          <div>
            <span className="dashboard-date-label">Today</span>
            <p className="dashboard-date-value">{today}</p>
          </div>
        </div>
      </section>

      <section aria-labelledby="overview-heading">
        <div className="dashboard-section-heading">
          <div>
            <h2 id="overview-heading">At a glance</h2>
            <p>Current workforce and operations snapshots</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Link to="/staff" aria-label="Open employee master" className="dashboard-stat-link">
            <Card className="dashboard-stat-card">
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">Total employees</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{isLoading ? '—' : totalEmployees}</p>
                  <p className="mt-2 text-xs text-slate-500">People in the employee master</p>
                </div>
                <span className="dashboard-stat-icon"><Users className="h-5 w-5" /></span>
              </CardContent>
            </Card>
          </Link>
          <Link to="/payroll" aria-label="Open payroll and timesheets" className="dashboard-stat-link">
            <Card className="dashboard-stat-card">
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">Yesterday’s timesheets</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{isLoading ? '—' : workedYesterday}</p>
                  <p className="mt-2 text-xs text-slate-500">Records for the previous day</p>
                </div>
                <span className="dashboard-stat-icon"><Clock3 className="h-5 w-5" /></span>
              </CardContent>
            </Card>
          </Link>
          <Link to="/master/building" aria-label="Open production building master" className="dashboard-stat-link">
            <Card className="dashboard-stat-card">
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="text-sm font-medium text-slate-500">Production departments</p>
                  <p className="mt-3 text-3xl font-bold tracking-tight text-slate-950">{isLoading ? '—' : totalBuildingsPlanned}</p>
                  <p className="mt-2 text-xs text-slate-500">Configured production units</p>
                </div>
                <span className="dashboard-stat-icon"><Building2 className="h-5 w-5" /></span>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>

      <section aria-labelledby="shortcuts-heading">
        <div className="dashboard-section-heading">
          <div>
            <h2 id="shortcuts-heading">Your shortcuts</h2>
            <p>Move directly to a common task</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Link to="/incentives/add" className="dashboard-action-link">
            <span className="dashboard-action-icon"><ClipboardList className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">Production entry</span>
              <span className="mt-1 block text-xs text-slate-500">Record completed work</span>
            </span>
            <ArrowRight className="dashboard-action-arrow h-4 w-4 shrink-0" />
          </Link>
          <Link to="/staff" className="dashboard-action-link">
            <span className="dashboard-action-icon"><Users className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">Employee master</span>
              <span className="mt-1 block text-xs text-slate-500">Find or update a person</span>
            </span>
            <ArrowRight className="dashboard-action-arrow h-4 w-4 shrink-0" />
          </Link>
          <Link to="/reports" className="dashboard-action-link">
            <span className="dashboard-action-icon"><FileText className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">Reports</span>
              <span className="mt-1 block text-xs text-slate-500">Review and export activity</span>
            </span>
            <ArrowRight className="dashboard-action-arrow h-4 w-4 shrink-0" />
          </Link>
          <Link to="/payroll" className="dashboard-action-link">
            <span className="dashboard-action-icon"><Wallet className="h-5 w-5" /></span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-slate-800">Payroll</span>
              <span className="mt-1 block text-xs text-slate-500">Review timesheet records</span>
            </span>
            <ArrowRight className="dashboard-action-arrow h-4 w-4 shrink-0" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
