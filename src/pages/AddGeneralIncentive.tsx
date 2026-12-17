import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Checkbox } from '@/components/ui/checkbox';
import { CalendarIcon, ChevronDown, X } from 'lucide-react';
import { format, startOfDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { API_ENDPOINTS, API_CONFIG } from '@/config/api';
import PageHeader from '@/components/PageHeader';

interface Building {
  _id: string;
  buildingName: string;
  isDeleted: boolean;
}

interface SelectedBuilding extends Building {
  amount: number;
}

const AddGeneralIncentive = () => {
  const [selectedBuildings, setSelectedBuildings] = useState<string[]>([]);
  const [buildingAmounts, setBuildingAmounts] = useState<{ [key: string]: number }>({});
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [isLoadingBuildings, setIsLoadingBuildings] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productionFromDate, setProductionFromDate] = useState<Date>();
  const [productionToDate, setProductionToDate] = useState<Date>();
  const [fromDateOpen, setFromDateOpen] = useState(false);
  const [toDateOpen, setToDateOpen] = useState(false);
  
  const { toast } = useToast();

  // Load buildings on component mount
  useEffect(() => {
    fetchBuildings();
  }, []);

  const fetchBuildings = async () => {
    setIsLoadingBuildings(true);
    console.log('Fetching buildings...');
    
    try {
      const authToken = sessionStorage.getItem('authToken');
      const response = await fetch(API_ENDPOINTS.PRODUCTION_DEPT, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        console.log('Buildings data:', data);
        setBuildings(data.data?.filter((building: Building) => !building.isDeleted) || []);
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch buildings",
        });
      }
    } catch (error) {
      console.error('Fetch buildings error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    } finally {
      setIsLoadingBuildings(false);
    }
  };

  const handleBuildingChange = (buildingId: string, checked: boolean) => {
    setSelectedBuildings(prev => {
      if (checked) {
        // Initialize amount to 0 when building is selected
        setBuildingAmounts(prevAmounts => ({
          ...prevAmounts,
          [buildingId]: 0
        }));
        return [...prev, buildingId];
      } else {
        // Remove amount when building is deselected
        setBuildingAmounts(prevAmounts => {
          const { [buildingId]: removed, ...rest } = prevAmounts;
          return rest;
        });
        return prev.filter(id => id !== buildingId);
      }
    });
  };

  const handleAmountChange = (buildingId: string, amount: number) => {
    setBuildingAmounts(prev => ({
      ...prev,
      [buildingId]: amount
    }));
  };

  const removeBuildingFromTable = (buildingId: string) => {
    setSelectedBuildings(prev => prev.filter(id => id !== buildingId));
    setBuildingAmounts(prev => {
      const { [buildingId]: removed, ...rest } = prev;
      return rest;
    });
  };

  const getSelectedBuildingsText = () => {
    if (selectedBuildings.length === 0) return "Select buildings...";
    if (selectedBuildings.length === 1) {
      const building = buildings.find(b => b._id === selectedBuildings[0]);
      return building?.buildingName || "Select buildings...";
    }
    return `${selectedBuildings.length} buildings selected`;
  };

  const getSelectedBuildingsData = (): SelectedBuilding[] => {
    return selectedBuildings.map(buildingId => {
      const building = buildings.find(b => b._id === buildingId);
      return {
        ...building!,
        amount: buildingAmounts[buildingId] || 0
      };
    });
  };

  const handleSubmit = async () => {
    if (selectedBuildings.length === 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select at least one building",
      });
      return;
    }

    if (!productionFromDate) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select a production from date",
      });
      return;
    }

    if (!productionToDate) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please select a production to date",
      });
      return;
    }

    // Check if all selected buildings have amounts
    const hasEmptyAmounts = selectedBuildings.some(buildingId => 
      !buildingAmounts[buildingId] || buildingAmounts[buildingId] <= 0
    );

    if (hasEmptyAmounts) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please enter valid amounts for all selected buildings",
      });
      return;
    }

    setIsSubmitting(true);
    console.log('Submitting general incentive data...');

    try {
      const authToken = sessionStorage.getItem('authToken');
      
      // Create incentive records for each selected building
      const incentiveData = selectedBuildings.map(buildingId => ({
        building_id: buildingId,
        amount: buildingAmounts[buildingId],
        production_from_date: format(productionFromDate, 'yyyy-MM-dd'),
        production_to_date: format(productionToDate, 'yyyy-MM-dd'),
        type: 'general_incentive'
      }));

      console.log('Creating general incentives:', incentiveData);

      // Note: This endpoint might need to be updated based on your actual API
      const response = await fetch(`${API_CONFIG.BASE_URL}/createGeneralIncentive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ incentives: incentiveData }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "General incentive records created successfully",
        });

        // Reset form
        setSelectedBuildings([]);
        setBuildingAmounts({});
        setProductionFromDate(undefined);
        setProductionToDate(undefined);
      } else {
        throw new Error('Failed to create general incentive records');
      }

    } catch (error) {
      console.error('Submit error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create general incentive records",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Incentives"
        title="General incentive entry"
        description="Apply a fixed incentive amount to selected production buildings over a date range."
      />
      <Card>
        <CardContent className="space-y-6 p-5 sm:p-7">
          <section aria-labelledby="general-incentive-period">
            <div className="mb-4">
              <h2 id="general-incentive-period" className="text-sm font-semibold text-slate-900">Effective period</h2>
              <p className="mt-1 text-xs text-slate-500">Select the production dates and buildings that will receive this incentive.</p>
            </div>
          {/* Production Date Range */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <Label htmlFor="productionFromDate">Production From Date</Label>
              <Popover open={fromDateOpen} onOpenChange={setFromDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="productionFromDate"
                    type="button"
                    variant="outline"
                    className={cn(
                      "mt-2 h-10 w-full min-w-0 justify-start text-left font-normal",
                      !productionFromDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {productionFromDate ? format(productionFromDate, 'dd-MM-yyyy') : 'dd-mm-yyyy'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={productionFromDate}
                    onSelect={(date) => {
                      setProductionFromDate(date);
                      setFromDateOpen(false);
                    }}
                    disabled={(date) => date > startOfDay(new Date())}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="min-w-0">
              <Label htmlFor="productionToDate">Production To Date</Label>
              <Popover open={toDateOpen} onOpenChange={setToDateOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="productionToDate"
                    type="button"
                    variant="outline"
                    className={cn(
                      "mt-2 h-10 w-full min-w-0 justify-start text-left font-normal",
                      !productionToDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4 shrink-0" />
                    <span className="truncate">
                      {productionToDate ? format(productionToDate, 'dd-MM-yyyy') : 'dd-mm-yyyy'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={productionToDate}
                    onSelect={(date) => {
                      setProductionToDate(date);
                      setToDateOpen(false);
                    }}
                    disabled={(date) => date > startOfDay(new Date())}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          </section>

          {/* Building Selection */}
          <div>
            <Label>Select buildings</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className="w-full justify-between text-left font-normal"
                >
                  <span className="truncate">{getSelectedBuildingsText()}</span>
                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-full p-0" align="start">
                <div className="max-h-60 overflow-y-auto">
                  {isLoadingBuildings ? (
                    <div className="p-4 text-sm text-muted-foreground">Loading buildings...</div>
                  ) : buildings.length === 0 ? (
                    <div className="p-4 text-sm text-muted-foreground">No buildings available</div>
                  ) : (
                    <div className="p-2">
                      {buildings.map((building) => (
                        <div key={building._id} className="flex items-center space-x-2 p-2 hover:bg-accent rounded-sm">
                          <Checkbox
                            id={building._id}
                            checked={selectedBuildings.includes(building._id)}
                            onCheckedChange={(checked) => handleBuildingChange(building._id, checked as boolean)}
                          />
                          <label
                            htmlFor={building._id}
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                          >
                            {building.buildingName}
                          </label>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </PopoverContent>
            </Popover>
          </div>

          {/* Selected Buildings with Amounts */}
          {selectedBuildings.length > 0 && (
            <div>
              <Label>Building incentive amounts</Label>
              <div className="table-frame mt-2">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Building Name</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getSelectedBuildingsData().map((building) => (
                      <TableRow key={building._id}>
                        <TableCell>{building.buildingName}</TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            placeholder="Enter amount"
                            value={buildingAmounts[building._id] || ''}
                            onChange={(e) => handleAmountChange(building._id, Number(e.target.value))}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => removeBuildingFromTable(building._id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end">
            <Button 
              onClick={handleSubmit} 
              disabled={isSubmitting || selectedBuildings.length === 0 || !productionFromDate || !productionToDate}
            >
              {isSubmitting ? 'Saving...' : 'Save General Incentive'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddGeneralIncentive;
