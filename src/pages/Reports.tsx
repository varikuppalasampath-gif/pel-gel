import React, { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  CalendarIcon,
  Download,
  Building,
  FileText,
} from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { API_ENDPOINTS } from '@/config/api';
import PageHeader from '@/components/PageHeader';

interface BuildingData {
  _id: string;
  buildingName: string;
  buildingCode: string;
  isDeleted: boolean;
}

interface BuildingOption {
  id: string;
  name: string;
}

const Reports = () => {
  const [selectedReport, setSelectedReport] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportPeriod, setReportPeriod] = useState('');
  const [selectedBuilding, setSelectedBuilding] = useState('');

  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();

  const [isDownloading, setIsDownloading] = useState(false);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);

  const [buildingOptions, setBuildingOptions] = useState<BuildingOption[]>([]);
  const [isLoadingBuildings, setIsLoadingBuildings] = useState(false);

  const { toast } = useToast();

  const reportOptions = [
    {
      value: 'EmployeeAllowences',
      label: 'Allowance Report',
    },
    {
      value: 'productionIncentives',
      label: 'Production Incentive Report',
    },
    {
      value: 'buildingwiseIncentives',
      label: 'Building-wise Incentive Report',
    },
  ];


  const reportTypeOptions = [
    { value: 'pdf', label: 'PDF' },
    { value: 'csv', label: 'CSV (plain text)' },
    { value: 'excel', label: 'Excel (.xlsx, colored header)' },
  ];

  const reportPeriodOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'custom', label: 'Custom Date Range' },
  ];

  // Building field only for Building-wise Incentive
  const isBuildingWise =
    selectedReport === 'building-wise-incentive';

  // Fetch buildings only when Building-wise Incentive is selected
  useEffect(() => {
    if (isBuildingWise) {
      fetchBuildings();
    } else {
      setSelectedBuilding('');
      setBuildingOptions([]);
    }
  }, [isBuildingWise]);

  const fetchBuildings = async () => {
    setIsLoadingBuildings(true);

    try {
      const authToken = sessionStorage.getItem('authToken');

      if (!authToken) {
        toast({
          title: 'Authentication Error',
          description: 'Please login again',
          variant: 'destructive',
        });
        return;
      }

      const response = await fetch(
        API_ENDPOINTS.PRODUCTION_DEPT,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch buildings');
      }

      const apiResponse = await response.json();

      if (
        apiResponse.status &&
        Array.isArray(apiResponse.data)
      ) {
        const activeBuildings = apiResponse.data
          .filter(
            (building: BuildingData) =>
              !building.isDeleted
          )
          .map((building: BuildingData) => ({
            id: building._id,
            name: `${building.buildingName} (${building.buildingCode})`,
          }));

        setBuildingOptions(activeBuildings);
      } else {
        throw new Error('Invalid API response format');
      }
    } catch (error) {
      console.error('Error fetching buildings:', error);

      toast({
        title: 'Error',
        description: 'Failed to load buildings',
        variant: 'destructive',
      });

      setBuildingOptions([]);
    } finally {
      setIsLoadingBuildings(false);
    }
  };

  const handleReportChange = (value: string) => {
    setSelectedReport(value);

    // Clear building when switching away
    if (value !== 'building-wise-incentive') {
      setSelectedBuilding('');
    }

    // Reset period when changing report
    setReportPeriod('');
  };

  const handleDownload = async () => {
    if (
      !selectedReport ||
      !reportType ||
      !reportPeriod ||
      !startDate ||
      !endDate
    ) {
      toast({
        title: 'Missing Information',
        description: 'Please select all required fields',
        variant: 'destructive',
      });
      return;
    }

    if (isBuildingWise && !selectedBuilding) {
      toast({
        title: 'Missing Information',
        description: 'Please select a building',
        variant: 'destructive',
      });
      return;
    }

    setIsDownloading(true);

    try {
      const authToken = sessionStorage.getItem('authToken');

      if (!authToken) {
        toast({
          title: 'Authentication Error',
          description: 'Please login again',
          variant: 'destructive',
        });
        return;
      }

      const params = new URLSearchParams({
        report: selectedReport,
        type: reportType,
        period: reportPeriod,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
      });

      // Add building only for Building-wise Incentive
      if (isBuildingWise && selectedBuilding) {
        params.append('building', selectedBuilding);
      }

      const response = await fetch(
        `${API_ENDPOINTS.DOWNLOAD_REPORT}?${params.toString()}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to download report');
      }

      const blob = await response.blob();

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;

      let filename = `${selectedReport}_report_${format(
        startDate,
        'yyyy-MM-dd'
      )}_to_${format(endDate, 'yyyy-MM-dd')}_${reportPeriod}`;

      if (isBuildingWise && selectedBuilding) {
        filename += `_${selectedBuilding}`;
      }

      filename += reportType === 'excel' ? '.xlsx' : `.${reportType}`;

      link.download = filename;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      window.URL.revokeObjectURL(url);

      toast({
        title: 'Success',
        description: 'Report downloaded successfully',
      });
    } catch (error) {
      console.error('Download error:', error);

      toast({
        title: 'Error',
        description: 'Failed to download report',
        variant: 'destructive',
      });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Insights"
        title="Reports"
        description="Build and download allowance and production reports for a selected period."
      />

      <Card className="report-builder-card w-full max-w-5xl">
        <CardHeader className="report-builder-header flex-row items-center gap-4 space-y-0 p-5 sm:p-7">
          <span className="report-builder-icon">
            <FileText className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold">Configure your report</CardTitle>
            <CardDescription>Choose the data, date range, and export format you need.</CardDescription>
          </div>
        </CardHeader>
        <CardContent className="space-y-6 p-5 sm:p-7">

          {/* Report */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              Select Report
            </label>

            <Select
              value={selectedReport}
              onValueChange={handleReportChange}
            >
              <SelectTrigger className="h-11">
                <SelectValue placeholder="Choose a report" />
              </SelectTrigger>

              <SelectContent>
                {reportOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Report Period */}
          {selectedReport && (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Report Period
              </label>

              <Select
                value={reportPeriod}
                onValueChange={setReportPeriod}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Choose report period" />
                </SelectTrigger>

                <SelectContent>
                  {reportPeriodOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Building - Only Building-wise Incentive */}
          {isBuildingWise && (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Selected Building
              </label>

              <Select
                value={selectedBuilding}
                onValueChange={setSelectedBuilding}
                disabled={isLoadingBuildings}
              >
                <SelectTrigger className="h-11">
                  <SelectValue
                    placeholder={
                      isLoadingBuildings
                        ? 'Loading buildings...'
                        : 'Choose building'
                    }
                  />
                </SelectTrigger>

                <SelectContent>
                  {buildingOptions.map((building) => (
                    <SelectItem
                      key={building.id}
                      value={building.id}
                    >
                      <Building className="mr-2 inline h-4 w-4" />
                      {building.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Report Format */}
          {selectedReport && (
            <div className="space-y-2">
              <label className="text-sm font-medium">
                Report Format
              </label>

              <Select
                value={reportType}
                onValueChange={setReportType}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Choose format" />
                </SelectTrigger>

                <SelectContent>
                  {reportTypeOptions.map((option) => (
                    <SelectItem
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Date Range */}
          {selectedReport && (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

              {/* Start Date */}
              <div className="min-w-0 space-y-2">
                <label className="text-sm font-medium">
                  Start Date
                </label>

                <Popover
                  open={startDateOpen}
                  onOpenChange={setStartDateOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'h-11 w-full min-w-0 justify-start text-left font-normal',
                        !startDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />

                      <span className="truncate">{startDate
                        ? format(startDate, 'PPP')
                        : 'Pick a date'}</span>
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent
                    className="w-auto p-0"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={startDate}
                      onSelect={(date) => {
                        setStartDate(date);
                        setStartDateOpen(false);
                      }}
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* End Date */}
              <div className="min-w-0 space-y-2">
                <label className="text-sm font-medium">
                  End Date
                </label>

                <Popover
                  open={endDateOpen}
                  onOpenChange={setEndDateOpen}
                >
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        'h-11 w-full min-w-0 justify-start text-left font-normal',
                        !endDate && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />

                      <span className="truncate">{endDate
                        ? format(endDate, 'PPP')
                        : 'Pick a date'}</span>
                    </Button>
                  </PopoverTrigger>

                  <PopoverContent
                    className="w-auto p-0"
                    align="start"
                  >
                    <Calendar
                      mode="single"
                      selected={endDate}
                      onSelect={(date) => {
                        setEndDate(date);
                        setEndDateOpen(false);
                      }}
                      disabled={(date) =>
                        startDate ? date < startDate : false
                      }
                      initialFocus
                      className="p-3 pointer-events-auto"
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          )}

          {/* Download */}
          {selectedReport && (
            <Button
              onClick={handleDownload}
              disabled={
                !reportPeriod ||
                !reportType ||
                !startDate ||
                !endDate ||
                isDownloading ||
                (isBuildingWise && !selectedBuilding)
              }
              className="h-11 w-full"
            >
              <Download className="mr-2 h-4 w-4" />

              {isDownloading
                ? 'Downloading...'
                : 'Download Report'}
            </Button>
          )}

        </CardContent>
      </Card>
      <div className="mt-5 grid w-full max-w-5xl grid-cols-1 gap-3 md:grid-cols-3">
        {[
          { step: '01', title: 'Choose a report', detail: 'Select the records you need to review.' },
          { step: '02', title: 'Set the scope', detail: 'Choose a period, date range, and format.' },
          { step: '03', title: 'Download', detail: 'Export your report for analysis or sharing.' },
        ].map((item) => (
          <div key={item.step} className="report-step-card">
            <span className="report-step-number">{item.step}</span>
            <div>
              <p className="text-sm font-semibold text-slate-800">{item.title}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500">{item.detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

};

export default Reports;