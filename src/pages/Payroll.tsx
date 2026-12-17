import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToast } from '@/components/ui/use-toast';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar, Search, Download } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { API_CONFIG } from '@/config/api';
import { downloadStyledSpreadsheet } from '@/lib/spreadsheet';
import PageHeader from '@/components/PageHeader';

interface PayrollRecord {
  employeeId: string;
  employeeName: string;
  buildingName: string;
  natureName: string;
  productionDate: string;
  workedHrs: number;
  shiftHrs: number;
  amount: number;
  type: 'allowance' | 'incentive';
}

const Payroll = () => {
  const [fromDate, setFromDate] = useState<Date>();
  const [toDate, setToDate] = useState<Date>();
  const [fromDateOpen, setFromDateOpen] = useState(false);
  const [toDateOpen, setToDateOpen] = useState(false);
  const [payrollRecords, setPayrollRecords] = useState<PayrollRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!fromDate || !toDate) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select both from and to dates",
      });
      return;
    }

    if (fromDate > toDate) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "From date cannot be greater than to date",
      });
      return;
    }

    setIsLoading(true);
    const fromDateStr = format(fromDate, 'yyyy-MM-dd');
    const toDateStr = format(toDate, 'yyyy-MM-dd');

    try {
      const authToken = sessionStorage.getItem('authToken');
      
      // Fetch allowances
      const allowanceResponse = await fetch(
        `${API_CONFIG.BASE_URL}/getEmpAllowences?fromDate=${fromDateStr}&toDate=${toDateStr}`,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      // Fetch incentives
      const incentiveResponse = await fetch(
        `${API_CONFIG.BASE_URL}/getAllTimeSheets?fromDate=${fromDateStr}&toDate=${toDateStr}`,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (allowanceResponse.ok && incentiveResponse.ok) {
        const allowanceData = await allowanceResponse.json();
        const incentiveData = await incentiveResponse.json();

        const records: PayrollRecord[] = [];

        // Process allowances
        (allowanceData.data || []).forEach((record: any) => {
          records.push({
            employeeId: record.empCode || 'N/A',
            employeeName: record.employee_id?.fullName || 'Unknown',
            buildingName: record.building_id?.buildingName || 'N/A',
            natureName: 'N/A',
            productionDate: record.productionDate ? format(new Date(record.productionDate), 'dd-MM-yyyy') : 'N/A',
            workedHrs: 0,
            shiftHrs: 0,
            amount: parseFloat(record.amount) || 0,
            type: 'allowance',
          });
        });

        // Process incentives
        (incentiveData.data || []).forEach((record: any) => {
          records.push({
            employeeId: record.employeeCode || record.empCode || 'N/A',
            employeeName: record.employee_id?.fullName || 'Unknown',
            buildingName: record.building_id?.buildingName || 'N/A',
            natureName: record.nature_id?.productionNature || 'N/A',
            productionDate: record.productionDate ? format(new Date(record.productionDate), 'dd-MM-yyyy') : 'N/A',
            workedHrs: record.workedHrs || 0,
            shiftHrs: record.shiftHrs || 0,
            amount: parseFloat(record.incentiveAmount) || 0,
            type: 'incentive',
          });
        });

        setPayrollRecords(records);
        setCurrentPage(1);

        if (records.length === 0) {
          toast({
            title: "No Records Found",
            description: "No payroll records found for the selected date range",
          });
        }
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch payroll records",
        });
      }
    } catch (error) {
      console.error('Fetch payroll records error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getPayrollExportData = () => {
    const columns = ['Employee ID', 'Employee Name', 'Building', 'Nature', 'Production Date', 'Worked Hrs', 'Shift Hrs', 'Amount', 'Type'];
    const rows = payrollRecords.map((record) => [
      record.employeeId,
      record.employeeName,
      record.buildingName,
      record.natureName,
      record.productionDate,
      record.workedHrs,
      record.shiftHrs,
      record.amount.toFixed(2),
      record.type,
    ]);
    const totalAmount = payrollRecords.reduce((sum, record) => sum + record.amount, 0);
    rows.push(['', '', '', '', '', '', 'TOTAL', totalAmount.toFixed(2), '']);
    return { columns, rows };
  };

  const downloadCSV = () => {
    if (payrollRecords.length === 0) {
      toast({
        variant: "destructive",
        title: "No Data",
        description: "No payroll data to download",
      });
      return;
    }

    const { columns, rows } = getPayrollExportData();
    const escapeCell = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const csvContent = [columns, ...rows]
      .map((row) => row.map(escapeCell).join(','))
      .join('\r\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `payroll_report_${format(fromDate!, 'yyyy-MM-dd')}_to_${format(toDate!, 'yyyy-MM-dd')}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast({
      title: "Success",
      description: "Payroll CSV downloaded. CSV files do not support header colors; use Excel for the styled version.",
    });
  };

  const downloadExcel = async () => {
    if (payrollRecords.length === 0) {
      toast({
        variant: "destructive",
        title: "No Data",
        description: "No payroll data to download",
      });
      return;
    }

    const authToken = sessionStorage.getItem('authToken');
    if (!authToken) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "Please login again to download the Excel report.",
      });
      return;
    }

    setIsExportingExcel(true);
    try {
      const { columns, rows } = getPayrollExportData();
      await downloadStyledSpreadsheet(authToken, {
        filename: `payroll_report_${format(fromDate!, 'yyyy-MM-dd')}_to_${format(toDate!, 'yyyy-MM-dd')}`,
        worksheetName: 'Payroll Report',
        columns,
        rows,
      });
      toast({
        title: "Success",
        description: "Styled payroll Excel report downloaded successfully.",
      });
    } catch (error) {
      console.error("Payroll Excel export error:", error);
      toast({
        variant: "destructive",
        title: "Export failed",
        description: "Unable to generate the payroll Excel report.",
      });
    } finally {
      setIsExportingExcel(false);
    }
  };

  const calculateTotals = () => {
    const totalAllowance = payrollRecords.filter(r => r.type === 'allowance').reduce((sum, r) => sum + (r.amount || 0), 0);
    const totalIncentive = payrollRecords.filter(r => r.type === 'incentive').reduce((sum, r) => sum + (r.amount || 0), 0);
    return {
      totalAllowance,
      totalIncentive,
      totalPayroll: totalAllowance + totalIncentive,
    };
  };

  const totals = calculateTotals();

  // Pagination calculations
  const totalPages = Math.ceil(payrollRecords.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const currentRecords = payrollRecords.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Compensation"
        title="Payroll management"
        description="Review allowance and incentive totals across a selected date range."
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          {/* Filter Controls */}
          <div className="app-panel mb-6 space-y-4">
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <Label htmlFor="fromDate">From Date</Label>
                <Popover open={fromDateOpen} onOpenChange={setFromDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "mt-2 h-10 w-full min-w-0 justify-start text-left font-normal",
                        !fromDate && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4 shrink-0" />
                      <span className="truncate">{fromDate ? format(fromDate, "PPP") : "Pick a date"}</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={fromDate}
                      onSelect={(date) => {
                        setFromDate(date);
                        setFromDateOpen(false);
                      }}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              <div className="min-w-0">
                <Label htmlFor="toDate">To Date</Label>
                <Popover open={toDateOpen} onOpenChange={setToDateOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "mt-2 h-10 w-full min-w-0 justify-start text-left font-normal",
                        !toDate && "text-muted-foreground"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4 shrink-0" />
                      <span className="truncate">{toDate ? format(toDate, "PPP") : "Pick a date"}</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={toDate}
                      onSelect={(date) => {
                        setToDate(date);
                        setToDateOpen(false);
                      }}
                      initialFocus
                      className={cn("p-3 pointer-events-auto")}
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div className="flex items-end">
                <Button
                  onClick={handleSearch}
                  disabled={isLoading}
                  className="w-full"
                >
                  <Search className="mr-2 h-4 w-4" />
                  {isLoading ? 'Searching...' : 'Generate Report'}
                </Button>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={downloadCSV}
                  disabled={payrollRecords.length === 0}
                  className="w-full"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download CSV
                </Button>
              </div>
              <div className="flex items-end">
                <Button
                  onClick={downloadExcel}
                  disabled={payrollRecords.length === 0 || isExportingExcel}
                  className="w-full"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isExportingExcel ? 'Preparing Excel...' : 'Download Excel'}
                </Button>
              </div>
            </div>
          </div>

          {/* Results Summary */}
          {payrollRecords.length > 0 && (
            <div className="mb-5 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div>
                  <span className="text-green-800 font-medium block">Total Employees</span>
                  <span className="text-green-900 font-bold text-xl">{payrollRecords.length}</span>
                </div>
                <div>
                  <span className="text-green-800 font-medium block">Total Allowances</span>
                  <span className="text-green-900 font-bold text-xl">₹{totals.totalAllowance.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-green-800 font-medium block">Total Incentives</span>
                  <span className="text-green-900 font-bold text-xl">₹{totals.totalIncentive.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-green-800 font-medium block">Total Payroll</span>
                  <span className="text-green-900 font-bold text-xl">₹{totals.totalPayroll.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Payroll Table */}
          <div className="table-frame">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Employee ID</TableHead>
                  <TableHead>Employee Name</TableHead>
                  <TableHead>Building</TableHead>
                  <TableHead>Nature</TableHead>
                  <TableHead>Production Date</TableHead>
                  <TableHead>Worked Hrs</TableHead>
                  <TableHead>Shift Hrs</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Type</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      Loading payroll records...
                    </TableCell>
                  </TableRow>
                ) : payrollRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      {fromDate && toDate ? 'No payroll records found for the selected date range' : 'Select date range and click "Generate Report" to view payroll data'}
                    </TableCell>
                  </TableRow>
                ) : (
                  <>
                    {currentRecords.map((record, index) => (
                      <TableRow key={`${record.employeeId}-${index}`}>
                        <TableCell className="font-medium">{startIndex + index + 1}</TableCell>
                        <TableCell className="font-medium">{record.employeeId}</TableCell>
                        <TableCell>{record.employeeName}</TableCell>
                        <TableCell>{record.buildingName}</TableCell>
                        <TableCell>{record.natureName}</TableCell>
                        <TableCell>{record.productionDate}</TableCell>
                        <TableCell className="text-center">{record.workedHrs}</TableCell>
                        <TableCell className="text-center">{record.shiftHrs}</TableCell>
                        <TableCell className="font-medium">₹{(record.amount || 0).toFixed(2)}</TableCell>
                        <TableCell className="capitalize">{record.type}</TableCell>
                      </TableRow>
                    ))}
                    {/* Totals Row */}
                    <TableRow className="bg-slate-50 font-bold">
                      <TableCell colSpan={8} className="text-right font-bold text-slate-700">TOTAL</TableCell>
                      <TableCell className="font-bold text-slate-900">₹{(totals.totalAllowance + totals.totalIncentive).toFixed(2)}</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {startIndex + 1} to {Math.min(endIndex, payrollRecords.length)} of {payrollRecords.length} records
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Payroll;