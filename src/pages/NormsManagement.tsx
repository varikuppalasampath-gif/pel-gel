import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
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
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Plus, Edit } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import NormsForm from '@/components/NormsForm';
import { API_CONFIG } from '@/config/api';
import PageHeader from '@/components/PageHeader';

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
  }>;
  startDate: string;
  endDate: string;
  isDeleted: boolean;
}

const NormsManagement = () => {
  const [normsData, setNormsData] = useState<ProductionNature[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingNorm, setEditingNorm] = useState<ProductionNature | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const { toast } = useToast();

  const fetchNormsData = async (page = 1) => {
    setIsLoading(true);
    console.log('Fetching norms data...');
    
    try {
      const authToken = sessionStorage.getItem('authToken');
      console.log('Auth token:', authToken ? 'Present' : 'Missing');
      
      const response = await fetch(`${API_CONFIG.BASE_URL}/ProductionNature?page=${page}&limit=10`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Response data:', data);
        // Filter out deleted norms
        setNormsData(data.data?.filter((norm: ProductionNature) => !norm.isDeleted) || []);
        setTotalPages(data.totalPages || 1);
        setTotalItems(data.totalItems || 0);
        setCurrentPage(data.currentPage || 1);
      } else {
        console.error('API Error:', response.status, response.statusText);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to fetch norms data",
        });
      }
    } catch (error) {
      console.error('Fetch norms data error:', error);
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
    fetchNormsData();
  }, []);

  const handleAddNorm = () => {
    setEditingNorm(null);
    setIsDialogOpen(true);
  };

  const handleEditNorm = (norm: ProductionNature) => {
    setEditingNorm(norm);
    setIsDialogOpen(true);
  };

  const handleNormSaved = () => {
    setIsDialogOpen(false);
    setEditingNorm(null);
    fetchNormsData(currentPage);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchNormsData(page);
  };

  const handleCancel = () => {
    setIsDialogOpen(false);
    setEditingNorm(null);
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  return (
    <div className="page-shell">
      <PageHeader
        eyebrow="Master data"
        title="Production norms"
        description="Define production targets and incentive rules for each location."
        actions={<Button onClick={handleAddNorm}><Plus className="h-4 w-4" />Add norm</Button>}
      />
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="table-frame">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>#</TableHead>
                  <TableHead>Building Name</TableHead>
                  <TableHead>Production Nature</TableHead>
                  <TableHead>Production Type</TableHead>
                  <TableHead>Man Power</TableHead>
                  <TableHead>Norms</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      Loading norms data...
                    </TableCell>
                  </TableRow>
                ) : normsData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No norms data found
                    </TableCell>
                  </TableRow>
                ) : (
                  normsData.map((norm, index) => (
                    <TableRow key={norm._id}>
                      <TableCell className="font-medium">{(currentPage - 1) * 10 + index + 1}</TableCell>
                      <TableCell className="font-medium">{norm.building_id?.buildingName || 'N/A'}</TableCell>
                      <TableCell>{norm.productionNature}</TableCell>
                      <TableCell>{norm.productionType}</TableCell>
                      <TableCell>{norm.manpower}</TableCell>
                      <TableCell>{norm.norms}</TableCell>
                      <TableCell>
                        <Button
                          size="sm"
                          onClick={() => handleEditNorm(norm)}
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          EDIT
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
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
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage > 1) handlePageChange(currentPage - 1);
                      }}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          handlePageChange(page);
                        }}
                        isActive={currentPage === page}
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  ))}
                  
                  <PaginationItem>
                    <PaginationNext 
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        if (currentPage < totalPages) handlePageChange(currentPage + 1);
                      }}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : ""}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingNorm ? 'Edit Production Nature' : 'New Production Nature'}
            </DialogTitle>
          </DialogHeader>
          <NormsForm
            norm={editingNorm}
            onSave={handleNormSaved}
            onCancel={handleCancel}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default NormsManagement;
