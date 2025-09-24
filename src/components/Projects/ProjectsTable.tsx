import { useState, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Filter, ChevronLeft, ChevronRight, ArrowUpDown, Eye, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useProjects } from '@/hooks/useProjects';
import { Skeleton } from '@/components/ui/skeleton';
import type { Database } from '@/integrations/supabase/types';

type Project = Database['public']['Tables']['projects']['Row'];

type SortField = 'name' | 'startDate' | 'endDate' | 'status' | 'budget';
type SortDirection = 'asc' | 'desc';

export default function ProjectsTable() {
  const { language } = useLanguage();
  const { projects, isLoading, error } = useProjects();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'ongoing':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'completed':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'planning':
      case 'planned':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'on_hold':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusLabel = (status: string) => {
    const statusMap: Record<string, { en: string; ar: string }> = {
      'planning': { en: 'Planning', ar: 'التخطيط' },
      'active': { en: 'Active', ar: 'نشط' },
      'on_hold': { en: 'On Hold', ar: 'معلق' },
      'completed': { en: 'Completed', ar: 'مكتمل' },
      'cancelled': { en: 'Cancelled', ar: 'ملغي' }
    };
    return statusMap[status] || { en: status, ar: status };
  };

  const filteredAndSortedProjects = useMemo(() => {
    if (!projects) return [];
    
    let filtered = projects.filter(project => {
      const matchesSearch = project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (project.donor && project.donor.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           project.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      return matchesSearch && matchesStatus;
    });

    filtered.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortField === 'name') {
        aValue = a.name;
        bValue = b.name;
      } else if (sortField === 'startDate') {
        aValue = new Date(a.start_date);
        bValue = new Date(b.start_date);
      } else if (sortField === 'endDate') {
        aValue = new Date(a.end_date);
        bValue = new Date(b.end_date);
      } else if (sortField === 'status') {
        aValue = a.status;
        bValue = b.status;
      } else if (sortField === 'budget') {
        aValue = a.budget || 0;
        bValue = b.budget || 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [projects, searchTerm, statusFilter, sortField, sortDirection]);

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedProjects.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredAndSortedProjects, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedProjects.length / itemsPerPage);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          {language === 'en' ? 'Projects Overview' : 'نظرة عامة على المشاريع'}
        </CardTitle>
        
        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder={language === 'en' ? 'Search projects...' : 'البحث في المشاريع...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder={language === 'en' ? 'Filter by status' : 'تصفية حسب الحالة'} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{language === 'en' ? 'All Status' : 'جميع الحالات'}</SelectItem>
              <SelectItem value="planning">{language === 'en' ? 'Planning' : 'التخطيط'}</SelectItem>
              <SelectItem value="active">{language === 'en' ? 'Active' : 'نشط'}</SelectItem>
              <SelectItem value="on_hold">{language === 'en' ? 'On Hold' : 'معلق'}</SelectItem>
              <SelectItem value="completed">{language === 'en' ? 'Completed' : 'مكتمل'}</SelectItem>
              <SelectItem value="cancelled">{language === 'en' ? 'Cancelled' : 'ملغي'}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">
                  {language === 'en' ? 'ID' : 'المعرف'}
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort('name')}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    {language === 'en' ? 'Project Name' : 'اسم المشروع'}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort('status')}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    {language === 'en' ? 'Status' : 'الحالة'}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                 <TableHead>
                   {language === 'en' ? 'Donor' : 'المانح'}
                 </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort('startDate')}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    {language === 'en' ? 'Start Date' : 'تاريخ البداية'}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort('endDate')}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    {language === 'en' ? 'End Date' : 'تاريخ النهاية'}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                 <TableHead>{language === 'en' ? 'Location' : 'الموقع'}</TableHead>
                 <TableHead>{language === 'en' ? 'SDGs' : 'أهداف التنمية المستدامة'}</TableHead>
                <TableHead>
                  <Button
                    variant="ghost"
                    onClick={() => handleSort('budget')}
                    className="h-auto p-0 font-semibold hover:bg-transparent"
                  >
                    {language === 'en' ? 'Budget' : 'الميزانية'}
                    <ArrowUpDown className="ml-2 h-4 w-4" />
                  </Button>
                </TableHead>
                <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                // Loading skeleton
                Array.from({ length: itemsPerPage }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-24" /></TableCell>
                  </TableRow>
                ))
              ) : error ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-red-500 py-8">
                    {language === 'en' ? 'Error loading projects' : 'خطأ في تحميل المشاريع'}: {error.message}
                  </TableCell>
                </TableRow>
              ) : paginatedProjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} className="text-center text-muted-foreground py-8">
                    {language === 'en' ? 'No projects found' : 'لم يتم العثور على مشاريع'}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedProjects.map((project) => {
                  const statusLabel = getStatusLabel(project.status || 'planning');
                  return (
                    <TableRow key={project.id} className="hover:bg-muted/50">
                      <TableCell className="font-mono text-sm">{project.id.slice(0, 8)}...</TableCell>
                      <TableCell className="font-medium">{project.name}</TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(project.status || 'planning')}>
                          {language === 'en' ? statusLabel.en : statusLabel.ar}
                        </Badge>
                      </TableCell>
                      <TableCell>{project.donor || 'N/A'}</TableCell>
                      <TableCell>{formatDate(project.start_date)}</TableCell>
                      <TableCell>{formatDate(project.end_date)}</TableCell>
                      <TableCell>
                        {project.location ? 
                          (typeof project.location === 'string' ? 
                            project.location : 
                            `${(project.location as any)?.city || ''}, ${(project.location as any)?.country || ''}`.replace(/^,\s*/, '').replace(/,\s*$/, '') || 'N/A'
                          ) : 'N/A'
                        }
                      </TableCell>
                      <TableCell>
                        {project.sdgs && project.sdgs.length > 0 ? (
                          <span className="text-sm">
                            {project.sdgs.slice(0, 2).join(', ')}{project.sdgs.length > 2 && '...'}
                          </span>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell>
                        {project.budget ? formatCurrency(Number(project.budget), project.currency || 'USD') : 'N/A'}
                      </TableCell>
                      <TableCell>
                        <Button asChild size="sm" variant="outline">
                          <Link to={`/projects/${project.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            {language === 'en' ? 'View Details' : 'عرض التفاصيل'}
                          </Link>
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
          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-muted-foreground">
              {language === 'en' 
                ? `Showing ${(currentPage - 1) * itemsPerPage + 1} to ${Math.min(currentPage * itemsPerPage, filteredAndSortedProjects.length)} of ${filteredAndSortedProjects.length} projects`
                : `عرض ${(currentPage - 1) * itemsPerPage + 1} إلى ${Math.min(currentPage * itemsPerPage, filteredAndSortedProjects.length)} من ${filteredAndSortedProjects.length} مشروع`
              }
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
                {language === 'en' ? 'Previous' : 'السابق'}
              </Button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCurrentPage(page)}
                    className="w-8 h-8"
                  >
                    {page}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                {language === 'en' ? 'Next' : 'التالي'}
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}