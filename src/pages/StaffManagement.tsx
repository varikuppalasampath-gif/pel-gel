
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from '@/components/ui/pagination';
import { Search, Plus, Edit } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import AddEditEmployeeForm from '@/components/AddEditEmployeeForm';
import { API_CONFIG } from '@/config/api';
import PageHeader from '@/components/PageHeader';

interface Employee {
  _id: string;
  empCode: string;
  title?: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  designation: string;
  department: string;
  email?: string;
}

const StaffManagement = () => {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [searchCode, setSearchCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [pageGroup, setPageGroup] = useState(0); // Track which group of 3 pages we're showing
  const itemsPerPage = 10;
  const pagesPerGroup = 3;
  const { toast } = useToast();

  const fetchEmployees = async (page: number = 1, empCode?: string) => {
    setIsLoading(true);
    console.log('Fetching employees...', empCode ? `with empCode: ${empCode}` : 'all employees', `page: ${page}`);
    
    try {
      const authToken = sessionStorage.getItem('authToken');
      console.log('Auth token:', authToken ? 'Present' : 'Missing');
      
      let url = `${API_CONFIG.BASE_URL}/employeesList?page=${page}&limit=${itemsPerPage}`;
      if (empCode) {
        url += `&empCode=${empCode}`;
      }
      
      console.log('API URL:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Response data:', data);
        setEmployees(data.data || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.totalItems || 0);
        setCurrentPage(data.currentPage || 1);
      } else {
        console.error('API Error:', response.status, response.statusText);
        toast({
          variant: "destructive", 
          title: "Error",
          description: "Failed to fetch employees",
        });
      }
    } catch (error) {
      console.error('Fetch employees error:', error);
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
    fetchEmployees();
  }, []);

  const handleSearch = () => {
    setCurrentPage(1);
    fetchEmployees(1, searchCode);
  };

  const handleAddEmployee = () => {
    setEditingEmployee(null);
    setIsDialogOpen(true);
  };

  const handleEditEmployee = (employee: Employee) => {
    setEditingEmployee(employee);
    setIsDialogOpen(true);
  };

  const handleEmployeeSaved = () => {
    setIsDialogOpen(false);
    setEditingEmployee(null);
    fetchEmployees(currentPage);
  };

  const handleCancel = () => {
    setIsDialogOpen(false);
    setEditingEmployee(null);
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="People"
        title="Employee master"
        description="Maintain employee identities and organizational details."
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex w-full items-center gap-2 sm:max-w-lg">
              <Input
                placeholder="Search by Employee Code..."
                value={searchCode}
                onChange={(e) => setSearchCode(e.target.value)}
                className="min-w-0 flex-1"
              />
              <Button onClick={handleSearch} disabled={isLoading}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
            <Button onClick={handleAddEmployee} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Add employee
            </Button>
          </div>

          <div className="table-frame">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Employee Code</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Department</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Loading employees...
                    </TableCell>
                  </TableRow>
                ) : employees.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      No employees found
                    </TableCell>
                  </TableRow>
                ) : (
                  employees.map((employee, index) => {
                    const displayName = employee.fullName || 
                      `${employee.title || ''} ${employee.firstName} ${employee.lastName}`.trim();
                    
                    return (
                      <TableRow key={employee._id || index}>
                        <TableCell>{(currentPage - 1) * itemsPerPage + index + 1}</TableCell>
                        <TableCell>{employee.empCode}</TableCell>
                        <TableCell>{displayName}</TableCell>
                        <TableCell>{employee.designation}</TableCell>
                        <TableCell>{employee.department}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditEmployee(employee)}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            EDIT
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-4 flex justify-center">
              <Pagination>
                <PaginationContent>
                   <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => {
                        if (currentPage > 1) {
                          const newPage = currentPage - 1;
                          setCurrentPage(newPage);
                          fetchEmployees(newPage, searchCode);
                          // Update page group if moving to previous group
                          const newGroup = Math.floor((newPage - 1) / pagesPerGroup);
                          setPageGroup(newGroup);
                        }
                      }}
                      className={currentPage <= 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                  
                  {(() => {
                    const startPage = pageGroup * pagesPerGroup + 1;
                    const endPage = Math.min(startPage + pagesPerGroup - 1, totalPages);
                    const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);
                    
                    return pages.map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          onClick={() => {
                            setCurrentPage(page);
                            fetchEmployees(page, searchCode);
                          }}
                          isActive={currentPage === page}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ));
                  })()}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => {
                        const lastPageInGroup = Math.min((pageGroup + 1) * pagesPerGroup, totalPages);
                        
                        if (currentPage < totalPages) {
                          const newPage = currentPage + 1;
                          setCurrentPage(newPage);
                          fetchEmployees(newPage, searchCode);
                          
                          // Move to next group if we've reached the end of current group
                          if (newPage > lastPageInGroup) {
                            setPageGroup(pageGroup + 1);
                          }
                        }
                      }}
                      className={currentPage >= totalPages ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingEmployee ? 'Edit Employee' : 'New Employee'}
            </DialogTitle>
          </DialogHeader>
          <AddEditEmployeeForm
            employee={editingEmployee}
            onSave={handleEmployeeSaved}
            onCancel={handleCancel}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StaffManagement;
