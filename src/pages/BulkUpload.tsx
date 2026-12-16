import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Upload, Download } from 'lucide-react';
import { API_ENDPOINTS } from '@/config/api';
import { downloadStyledSpreadsheet } from '@/lib/spreadsheet';
import PageHeader from '@/components/PageHeader';

type MasterTemplateType = 'building' | 'norms' | 'allowance' | 'employee';

const templateContents: Record<MasterTemplateType, string> = {
  building: 'buildingId,buildingName,buildingCode,description,startDate,endDate\nB001,Sample Building,SB01,Sample building description,2024-01-01,2024-12-31\nB002,Test Building,TB02,Test building description,2024-01-01,2024-12-31',
  allowance: 'allowence,shift,amount\nOvertime Allowance,Day Shift,500\nNight Allowance,Night Shift,750\nWeekend Allowance,Weekend Shift,600\nHoliday Allowance,Holiday Shift,1000',
  employee: 'title,firstName,lastName,fullName,email,designation,department,role,cader,empCode,pfNo,basic,fda,newVda,splPay,hra,ca,sa,ea,serAllow,linkMaintQcStoresAllow,seniorityAllow,stdGrossTotal,totalGrossWithCantAb,uanNumber,soWo,dateOfBirth,joiningDate,lastDate,dateOfProbation,accountNumber,ifsc,bankName,branchName,accountHolderName\nMr,John,Doe,John Doe,john.doe@company.com,Software Engineer,IT,Developer,Grade A,EMP001,PF12345,50000,5000,3000,2000,8000,1500,1000,2500,3000,1200,800,75000,78000,UAN123456789,SO001,1990-01-15,2020-01-01,2030-12-31,2020-07-01,1234567890,SBIN0001234,State Bank of India,Main Branch,John Doe\nMs,Jane,Smith,Jane Smith,jane.smith@company.com,Project Manager,IT,Manager,Grade B,EMP002,PF67890,70000,7000,4000,3000,12000,2000,1500,3500,4000,1800,1200,105000,108000,UAN987654321,SO002,1985-05-20,2018-03-15,2030-12-31,2018-09-15,9876543210,HDFC0002345,HDFC Bank,Corporate Branch,Jane Smith',
  norms: 'buildingId,productionNature,productionType,productionCode,manpower,norms,description,startDate,endDate,incentives.0.min,incentives.0.max,incentives.0.each,incentives.0.amount,incentives.0.additionalValues,incentives.1.min,incentives.1.max,incentives.1.each,incentives.1.amount,incentives.1.additionalValues\nB001,Manufacturing,Type A,PC001,10,100,Sample production norm,2024-01-01,2024-12-31,50,100,5,500,true,101,200,10,1000,false\nB002,Assembly,Type B,PC002,15,150,Assembly production norm,2024-01-01,2024-12-31,75,150,7,750,false,151,300,15,1500,true',
};

const BulkUpload = () => {
  const { toast } = useToast();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [masterType, setMasterType] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isDownloadingTemplate, setIsDownloadingTemplate] = useState(false);

  const masterTypes: { value: MasterTemplateType; label: string }[] = [
    { value: 'building', label: 'Building Master' },
    { value: 'norms', label: 'Norms Master' },
    { value: 'allowance', label: 'Allowance Master' },
    { value: 'employee', label: 'Employee Master' }
  ];

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !masterType) {
      toast({
        title: "Error",
        description: "Please select both a file and master type.",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    console.log('Starting upload process for:', masterType, selectedFile.name);

    try {
      const authToken = sessionStorage.getItem('authToken');
      
      if (!authToken) {
        toast({
          title: "Error",
          description: "Authentication token not found. Please log in again.",
          variant: "destructive"
        });
        return;
      }

      const formData = new FormData();
      formData.append('file', selectedFile);

      let uploadUrl = '';
      let successMessage = '';

      // Determine the correct API endpoint based on master type
      if (masterType === 'employee') {
        uploadUrl = API_ENDPOINTS.EMPLOYEE_UPLOAD;
        successMessage = `Successfully uploaded ${selectedFile.name} for Employee Master.`;
      } else if (masterType === 'building') {
        uploadUrl = API_ENDPOINTS.MASTER_DATA_UPLOAD;
        formData.append('type', 'building');
        successMessage = `Successfully uploaded ${selectedFile.name} for Building Master.`;
      } else if (masterType === 'allowance') {
        uploadUrl = API_ENDPOINTS.ALLOWANCE_DATA_UPLOAD;
        successMessage = `Successfully uploaded ${selectedFile.name} for Allowance Master.`;
      } else if (masterType === 'norms') {
        uploadUrl = API_ENDPOINTS.NORMS_MASTER_UPLOAD;
        successMessage = `Successfully uploaded ${selectedFile.name} for Norms Master.`;
      } else {
        // For other master types, show a placeholder message
        toast({
          title: "Upload started",
          description: `Uploading ${selectedFile.name} for ${masterType} master...`
        });

        setTimeout(() => {
          toast({
            title: "Upload completed",
            description: `Successfully uploaded ${selectedFile.name} to ${masterType} master.`
          });
          setSelectedFile(null);
          setMasterType('');
          setIsUploading(false);
        }, 2000);
        return;
      }

      console.log('Making POST request to:', uploadUrl);

      const response = await fetch(uploadUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
        },
        body: formData,
      });

      console.log('Response status:', response.status);

      if (response.ok) {
        const result = await response.json();
        console.log('Upload response:', result);
        
        toast({
          title: "Upload completed",
          description: successMessage
        });
        
        setSelectedFile(null);
        setMasterType('');
      } else {
        const errorData = await response.text();
        console.error('Upload error:', response.status, errorData);
        
        toast({
          title: "Upload failed",
          description: `Failed to upload ${masterType} data. Please check the file format and try again.`,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload failed",
        description: "Unable to connect to the server. Please try again later.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  const downloadTemplate = async (type: MasterTemplateType, format: 'csv' | 'xlsx') => {
    const csvContent = templateContents[type];
    const rows = csvContent.split(/\r?\n/).map((row) => row.split(','));
    const [columns, ...data] = rows;
    const filename = `${type}_master_template`;

    if (format === 'csv') {
      const link = document.createElement('a');
      const url = URL.createObjectURL(
        new Blob([`\uFEFF${csvContent.replace(/\n/g, '\r\n')}`], { type: 'text/csv;charset=utf-8;' })
      );
      link.href = url;
      link.download = `${filename}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast({
        title: "CSV template downloaded",
        description: "CSV files are plain text; use the Excel template for colored headers.",
      });
      return;
    }

    const authToken = sessionStorage.getItem('authToken');
    if (!authToken) {
      toast({
        title: "Authentication Error",
        description: "Please login again to download the Excel template.",
        variant: "destructive",
      });
      return;
    }

    setIsDownloadingTemplate(true);
    try {
      await downloadStyledSpreadsheet(authToken, {
        filename,
        worksheetName: `${type} master`,
        columns,
        rows: data,
      });
      toast({
        title: "Excel template downloaded",
        description: "The template includes a colored header row and can be uploaded as an .xlsx file.",
      });
    } catch (error) {
      console.error("Template download error:", error);
      toast({
        title: "Download failed",
        description: "Unable to generate the Excel template.",
        variant: "destructive",
      });
    } finally {
      setIsDownloadingTemplate(false);
    }
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Data tools"
        title="Bulk upload"
        description="Import master records from a template, or download a current template to prepare data."
      />
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Upload Master Data</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Select Master Type</label>
              <Select value={masterType} onValueChange={setMasterType}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose master type" />
                </SelectTrigger>
                <SelectContent>
                  {masterTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <label className="block text-sm font-medium mb-2">Select File</label>
              <Input
                type="file"
                accept=".xlsx,.csv"
                onChange={handleFileSelect}
                className="cursor-pointer"
                disabled={isUploading}
              />
              {selectedFile && (
                <p className="text-sm text-gray-600 mt-1">
                  Selected: {selectedFile.name}
                </p>
              )}
            </div>
            
            <Button 
              onClick={handleUpload}
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={!selectedFile || !masterType || isUploading}
            >
              <Upload className="mr-2 h-4 w-4" />
              {isUploading ? 'Uploading...' : 'Upload File'}
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Download Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600 mb-4">
              Excel templates have colored headers and can be uploaded directly. CSV templates remain available as plain-text alternatives.
            </p>
            {masterTypes.map(type => (
              <div key={type.value} className="flex items-center gap-2">
                <span className="min-w-0 flex-1 text-sm font-medium">{type.label}</span>
                <Button
                  variant="outline"
                  onClick={() => downloadTemplate(type.value, 'xlsx')}
                  disabled={isUploading || isDownloadingTemplate}
                >
                  <Download className="mr-2 h-4 w-4" />
                  Excel
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => downloadTemplate(type.value, 'csv')}
                  disabled={isUploading || isDownloadingTemplate}
                >
                  CSV
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
      
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Upload Guidelines</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid grid-cols-1 gap-3 text-sm text-slate-600 lg:grid-cols-2">
            <li className="rounded-lg bg-slate-50 p-3">File formats supported: Excel (.xlsx) and CSV (.csv)</li>
            <li className="rounded-lg bg-slate-50 p-3">Maximum file size: 10MB</li>
            <li className="rounded-lg bg-slate-50 p-3">Use the provided templates to ensure data compatibility.</li>
            <li className="rounded-lg bg-slate-50 p-3">Duplicate entries will be skipped during upload.</li>
            <li className="rounded-lg bg-slate-50 p-3">Invalid data rows will be reported after upload completion.</li>
            <li className="rounded-lg bg-slate-50 p-3">Employee Master uses the dedicated employee upload endpoint.</li>
            <li className="rounded-lg bg-slate-50 p-3">Building Master uses the building upload endpoint.</li>
            <li className="rounded-lg bg-slate-50 p-3">Allowance Master uses the allowance upload endpoint.</li>
            <li className="rounded-lg bg-slate-50 p-3"><strong>Building template:</strong> building ID, name, code, description, and effective dates.</li>
            <li className="rounded-lg bg-slate-50 p-3"><strong>Allowance template:</strong> allowance name, shift, and amount.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default BulkUpload;
