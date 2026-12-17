import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { API_CONFIG } from '@/config/api';
import { Plus, Minus } from 'lucide-react';
import { getTodayDateInputValue } from '@/lib/utils';

interface Building {
  _id: string;
  buildingId: string;
  buildingName: string;
  buildingCode: string;
  description: string;
  startDate: string;
  endDate: string;
  isDeleted: boolean;
}

interface ProductionNature {
  _id: string;
  building_id: {
    _id: string;
    buildingName: string;
    buildingCode: string;
  };
  productionNature: string;
  productionType: string;
  productionCode: string;
  manpower: number;
  norms: number;
  incentives: Array<{
    amount: number | null;
    each: number | null;
    min?: number | null;
    max?: number | null;
    additionalValues?: boolean;
  }>;
  startDate: string;
  endDate: string;
  isDeleted: boolean;
}

interface NormsFormProps {
  norm?: ProductionNature | null;
  onSave: () => void;
  onCancel: () => void;
}

const NormsForm: React.FC<NormsFormProps> = ({ norm, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    building_id: "",
    productionNature: "",
    productionType: "",
    productionCode: "",
    manpower: "",
    norms: "",
    startDate: "",
    endDate: "",
    targetEnabled: false,
    targetValue: "",
    referenceNorm: "",
    incentives: [{ min: "", max: "", each: "", amount: "", additionalValues: false }],
  });
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [referenceNorms, setReferenceNorms] = useState<ProductionNature[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isBuildingsLoading, setIsBuildingsLoading] = useState(false);
  const [isReferenceNormsLoading, setIsReferenceNormsLoading] = useState(false);
  const { toast } = useToast();

  // Fetch buildings and reference norms first
  useEffect(() => {
    fetchBuildings();
    fetchReferenceNorms();
  }, []);

  // Set form data after buildings are loaded
  useEffect(() => {
    console.log('Norm prop changed:', norm);
    console.log('Buildings available:', buildings.length);
    
    if (norm) {
      // Format incentives for editing
      const formattedIncentives = norm.incentives && norm.incentives.length > 0 
        ? norm.incentives.map(incentive => ({
            min: incentive.min?.toString() || "",
            max: incentive.max?.toString() || "",
            each: incentive.each?.toString() || "",
            amount: incentive.amount?.toString() || "",
            additionalValues: incentive.additionalValues || false,
          }))
        : [{ min: "", max: "", each: "", amount: "", additionalValues: false }];

      const formDataToSet = {
        building_id: norm.building_id?._id || "",
        productionNature: norm.productionNature || "",
        productionType: norm.productionType || "",
        productionCode: norm.productionCode || "",
        manpower: norm.manpower?.toString() || "",
        norms: norm.norms?.toString() || "",
        startDate: norm.startDate ? new Date(norm.startDate).toISOString().split('T')[0] : "",
        endDate: norm.endDate ? new Date(norm.endDate).toISOString().split('T')[0] : "",
        targetEnabled: (norm as any).target?.enabled || false,
        targetValue: (norm as any).target?.value?.toString() || "",
        referenceNorm: (norm as any).reference_nature || "",
        incentives: formattedIncentives,
      };
      
      console.log('Setting form data for edit:', formDataToSet);
      setFormData(formDataToSet);
    } else {
      console.log('Resetting form for new norm');
      setFormData({
        building_id: "",
        productionNature: "",
        productionType: "",
        productionCode: "",
        manpower: "",
        norms: "",
        startDate: "",
        endDate: "",
        targetEnabled: false,
        targetValue: "",
        referenceNorm: "",
        incentives: [{ min: "", max: "", each: "", amount: "", additionalValues: false }],
      });
    }
  }, [norm, buildings]); // Add buildings as dependency

  const fetchBuildings = async () => {
    setIsBuildingsLoading(true);
    console.log('Fetching buildings for dropdown...');
    
    try {
      const authToken = sessionStorage.getItem('authToken');
      
      if (!authToken) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Authentication token not found",
        });
        return;
      }

      // Fetch all buildings by requesting a large limit
      const response = await fetch(`${API_CONFIG.BASE_URL}/ProductionDept?limit=1000`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Buildings response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Buildings data:', data);
        // Filter out deleted buildings
        const availableBuildings = data.data?.filter((building: Building) => !building.isDeleted) || [];
        setBuildings(availableBuildings);
        console.log('Available buildings set:', availableBuildings);
      } else {
        console.error('Buildings API Error:', response.status, response.statusText);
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
      setIsBuildingsLoading(false);
    }
  };

  const fetchReferenceNorms = async () => {
    setIsReferenceNormsLoading(true);
    console.log('Fetching reference norms for dropdown...');
    
    try {
      const authToken = sessionStorage.getItem('authToken');
      
      if (!authToken) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Authentication token not found",
        });
        return;
      }

      const response = await fetch(`${API_CONFIG.BASE_URL}/ProductionNature`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Reference norms response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Reference norms data:', data);
        // Filter out deleted norms
        const availableNorms = data.data?.filter((norm: ProductionNature) => !norm.isDeleted) || [];
        setReferenceNorms(availableNorms);
        console.log('Available reference norms set:', availableNorms);
      } else {
        console.error('Reference norms API Error:', response.status, response.statusText);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch reference norms",
        });
      }
    } catch (error) {
      console.error('Fetch reference norms error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    } finally {
      setIsReferenceNormsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSelectChange = (value: string) => {
    console.log('Building selected:', value);
    setFormData(prev => ({
      ...prev,
      building_id: value
    }));
  };

  const handleIncentiveChange = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      incentives: prev.incentives.map((incentive, i) => 
        i === index ? { 
          ...incentive, 
          [field]: field === 'additionalValues' ? value === 'true' : value 
        } : incentive
      )
    }));
  };

  const addIncentive = () => {
    setFormData(prev => ({
      ...prev,
      incentives: [...prev.incentives, { min: "", max: "", each: "", amount: "", additionalValues: false }]
    }));
  };

  const removeIncentive = (index: number) => {
    if (formData.incentives.length > 1) {
      setFormData(prev => ({
        ...prev,
        incentives: prev.incentives.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that building is selected
    if (!formData.building_id) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a building",
      });
      return;
    }
    
    setIsLoading(true);
    console.log('Submitting norms form data:', formData);

    try {
      const authToken = sessionStorage.getItem('authToken');
      
      if (!authToken) {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Authentication token not found",
        });
        return;
      }

      // Prepare the payload with proper incentives formatting
      const formattedIncentives = formData.incentives.map(incentive => ({
        min: incentive.min ? parseFloat(incentive.min) : null,
        max: incentive.min && !incentive.max ? null : (incentive.max ? parseFloat(incentive.max) : null),
        each: incentive.each ? parseInt(incentive.each) : null,
        amount: incentive.amount ? parseFloat(incentive.amount) : null,
        additionalValues: incentive.additionalValues || false,
      }));

      const payload = {
        ...formData,
        manpower: parseInt(formData.manpower) || 0,
        norms: parseInt(formData.norms) || 0,
        target: {
          enabled: formData.targetEnabled,
          value: formData.targetEnabled && formData.targetValue ? parseFloat(formData.targetValue) : null,
        },
        reference_nature: formData.referenceNorm || null,
        incentives: formattedIncentives,
      };

      // Remove fields that are now nested or renamed
      delete (payload as any).targetEnabled;
      delete (payload as any).targetValue;
      delete (payload as any).referenceNorm;

      const url = norm 
        ? `${API_CONFIG.BASE_URL}/ProductionNature/${norm._id}`
        : `${API_CONFIG.BASE_URL}/ProductionNature`;
      
      const method = norm ? 'PUT' : 'POST';
      
      console.log(`Making ${method} request to:`, url);
      console.log('Payload:', payload);

      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('API Response:', result);
        
        toast({
          title: "Success",
          description: norm ? "Norms updated successfully" : "Norms created successfully",
        });
        
        onSave();
      } else {
        const errorData = await response.text();
        console.error('API Error:', response.status, errorData);
        
        toast({
          variant: "destructive",
          title: "Error",
          description: `Failed to ${norm ? 'update' : 'create'} norms`,
        });
      }
    } catch (error) {
      console.error('Submit error:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to connect to the server",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Get the selected building for display
  const selectedBuilding = buildings.find(building => building._id === formData.building_id);
  
  console.log('Current formData.building_id:', formData.building_id);
  console.log('Selected building:', selectedBuilding);
  console.log('Available buildings:', buildings);

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="building_id">Building</Label>
        <Select value={formData.building_id} onValueChange={handleSelectChange} disabled={isBuildingsLoading}>
          <SelectTrigger>
            <SelectValue placeholder={isBuildingsLoading ? "Loading buildings..." : "Select a building"} />
          </SelectTrigger>
          <SelectContent>
            {buildings.map((building) => (
              <SelectItem key={building._id} value={building._id}>
                {building.buildingName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="productionNature">Production Nature</Label>
          <Input
            id="productionNature"
            name="productionNature"
            value={formData.productionNature}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <Label htmlFor="productionType">Production Type</Label>
          <Select 
            value={formData.productionType} 
            onValueChange={(value) => setFormData(prev => ({ ...prev, productionType: value }))}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select production type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="group">Group</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="productionCode">Production Code</Label>
        <Input
          id="productionCode"
          name="productionCode"
          value={formData.productionCode}
          onChange={handleInputChange}
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="manpower">Manpower</Label>
          <Input
            id="manpower"
            name="manpower"
            type="number"
            value={formData.manpower}
            onChange={handleInputChange}
            required
          />
        </div>
        <div>
          <Label htmlFor="norms">Norms</Label>
          <Input
            id="norms"
            name="norms"
            type="number"
            value={formData.norms}
            onChange={handleInputChange}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="min-w-0">
          <Label htmlFor="startDate">Start Date</Label>
          <Input
            id="startDate"
            name="startDate"
            type="date"
            max={getTodayDateInputValue()}
            value={formData.startDate}
            onChange={handleInputChange}
            required
            className="w-full min-w-0"
          />
        </div>
        <div className="min-w-0">
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            name="endDate"
            type="date"
            max={getTodayDateInputValue()}
            value={formData.endDate}
            onChange={handleInputChange}
            required
            className="w-full min-w-0"
          />
        </div>
      </div>

      <div className="border rounded-lg p-4 space-y-3">
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            id="targetEnabled"
            checked={formData.targetEnabled}
            onChange={(e) => setFormData(prev => ({ ...prev, targetEnabled: e.target.checked }))}
            className="w-4 h-4"
          />
          <Label htmlFor="targetEnabled" className="font-medium">Target Section</Label>
        </div>
        
        {formData.targetEnabled && (
          <div>
            <Label htmlFor="targetValue">Target Value</Label>
            <Input
              id="targetValue"
              name="targetValue"
              type="number"
              value={formData.targetValue}
              onChange={handleInputChange}
              placeholder="Enter target value"
              step="0.01"
            />
          </div>
        )}
      </div>

      <div>
        <Label htmlFor="referenceNorm">Reference Norms</Label>
        <Select 
          value={formData.referenceNorm} 
          onValueChange={(value) => setFormData(prev => ({ ...prev, referenceNorm: value }))}
          disabled={isBuildingsLoading}
        >
          <SelectTrigger>
            <SelectValue placeholder={isBuildingsLoading ? "Loading buildings..." : "Select a building (optional)"} />
          </SelectTrigger>
          <SelectContent>
            {buildings.map((building) => (
              <SelectItem key={building._id} value={building._id}>
                {building.buildingName}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <Label>Incentives</Label>
          <Button
            type="button"
            size="sm"
            onClick={addIncentive}
            className="bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add Incentive
          </Button>
        </div>
        
        {formData.incentives.map((incentive, index) => (
          <div key={index} className="border rounded-lg p-4 space-y-2 mb-2">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Incentive {index + 1}</h4>
              {formData.incentives.length > 1 && (
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => removeIncentive(index)}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-2">
              <div>
                <Label htmlFor={`min-${index}`}>Min</Label>
                <Input
                  id={`min-${index}`}
                  type="number"
                  value={incentive.min}
                  onChange={(e) => handleIncentiveChange(index, 'min', e.target.value)}
                  placeholder="Min value"
                />
              </div>
              <div>
                <Label htmlFor={`max-${index}`}>Max</Label>
                <Input
                  id={`max-${index}`}
                  type="number"
                  value={incentive.max}
                  onChange={(e) => handleIncentiveChange(index, 'max', e.target.value)}
                  placeholder={incentive.min && !incentive.max ? "Infinite" : "Max value"}
                  disabled={incentive.min && !incentive.max}
                />
                {incentive.min && !incentive.max && (
                  <p className="text-xs text-muted-foreground mt-1">Auto set to infinite when min is provided</p>
                )}
              </div>
              <div>
                <Label htmlFor={`each-${index}`}>Each</Label>
                <Input
                  id={`each-${index}`}
                  type="number"
                  value={incentive.each}
                  onChange={(e) => handleIncentiveChange(index, 'each', e.target.value)}
                  placeholder="Each value"
                />
              </div>
              <div>
                <Label htmlFor={`amount-${index}`}>Amount</Label>
                <div className="space-y-2">
                  <Input
                    id={`amount-${index}`}
                    type="number"
                    value={incentive.amount}
                    onChange={(e) => handleIncentiveChange(index, 'amount', e.target.value)}
                    placeholder="Amount"
                    step="0.01"
                  />
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id={`additional-${index}`}
                      checked={incentive.additionalValues || false}
                      onChange={(e) => handleIncentiveChange(index, 'additionalValues', e.target.checked.toString())}
                      className="w-4 h-4"
                    />
                    <Label htmlFor={`additional-${index}`} className="text-sm">Additional</Label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isLoading}>
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading || isBuildingsLoading}>
          {isLoading ? 'Saving...' : (norm ? 'Update' : 'Create')}
        </Button>
      </div>
    </form>
  );
};

export default NormsForm;
