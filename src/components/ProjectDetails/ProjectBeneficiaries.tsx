import { useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, MapPin, Users, Search } from 'lucide-react';
import { DemoProject } from '@/data/demoProjects';

interface ProjectBeneficiariesProps {
  project: DemoProject;
}

interface Beneficiary {
  id: string;
  groupName: string;
  description: string;
  count: number;
  location: string;
  demographics: {
    ageRange: string;
    gender: string;
    vulnerabilityStatus: string;
  };
}

// Demo beneficiaries data
const demoBeneficiaries: Beneficiary[] = [
  {
    id: '1',
    groupName: 'School Children',
    description: 'Primary school students aged 6-12 receiving educational support',
    count: 1500,
    location: 'Central District',
    demographics: {
      ageRange: '6-12 years',
      gender: '52% Female, 48% Male',
      vulnerabilityStatus: 'High vulnerability'
    }
  },
  {
    id: '2',
    groupName: 'Women Entrepreneurs',
    description: 'Women participating in microfinance and business development programs',
    count: 350,
    location: 'Urban Areas',
    demographics: {
      ageRange: '25-45 years',
      gender: '100% Female',
      vulnerabilityStatus: 'Medium vulnerability'
    }
  },
  {
    id: '3',
    groupName: 'Rural Farmers',
    description: 'Small-scale farmers receiving agricultural training and support',
    count: 650,
    location: 'Rural Communities',
    demographics: {
      ageRange: '30-60 years',
      gender: '35% Female, 65% Male',
      vulnerabilityStatus: 'Medium vulnerability'
    }
  }
];

export default function ProjectBeneficiaries({ project }: ProjectBeneficiariesProps) {
  const { language } = useLanguage();
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>(demoBeneficiaries);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBeneficiary, setSelectedBeneficiary] = useState<Beneficiary | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const filteredBeneficiaries = beneficiaries.filter(b =>
    b.groupName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalBeneficiaries = beneficiaries.reduce((sum, b) => sum + b.count, 0);

  const handleAdd = () => {
    setSelectedBeneficiary(null);
    setIsEditing(false);
    setIsDialogOpen(true);
  };

  const handleEdit = (beneficiary: Beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setIsEditing(true);
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    setBeneficiaries(prev => prev.filter(b => b.id !== id));
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Total Beneficiaries' : 'إجمالي المستفيدين'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalBeneficiaries.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Across all groups' : 'عبر جميع المجموعات'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Beneficiary Groups' : 'مجموعات المستفيدين'}
            </CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{beneficiaries.length}</div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Active groups' : 'مجموعات نشطة'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {language === 'en' ? 'Locations' : 'المواقع'}
            </CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {new Set(beneficiaries.map(b => b.location)).size}
            </div>
            <p className="text-xs text-muted-foreground">
              {language === 'en' ? 'Unique locations' : 'مواقع فريدة'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Actions and Search */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder={language === 'en' ? 'Search beneficiaries...' : 'البحث في المستفيدين...'}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          {language === 'en' ? 'Add Group' : 'إضافة مجموعة'}
        </Button>
      </div>

      {/* Beneficiaries Table */}
      <Card>
        <CardHeader>
          <CardTitle>{language === 'en' ? 'Beneficiary Groups' : 'مجموعات المستفيدين'}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{language === 'en' ? 'Group Name' : 'اسم المجموعة'}</TableHead>
                  <TableHead>{language === 'en' ? 'Description' : 'الوصف'}</TableHead>
                  <TableHead>{language === 'en' ? 'Count' : 'العدد'}</TableHead>
                  <TableHead>{language === 'en' ? 'Location' : 'الموقع'}</TableHead>
                  <TableHead>{language === 'en' ? 'Demographics' : 'الديموغرافيا'}</TableHead>
                  <TableHead>{language === 'en' ? 'Actions' : 'الإجراءات'}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBeneficiaries.map((beneficiary) => (
                  <TableRow key={beneficiary.id}>
                    <TableCell className="font-medium">{beneficiary.groupName}</TableCell>
                    <TableCell className="max-w-xs truncate" title={beneficiary.description}>
                      {beneficiary.description}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {beneficiary.count.toLocaleString()}
                    </TableCell>
                    <TableCell>{beneficiary.location}</TableCell>
                    <TableCell className="text-sm">
                      <div>{beneficiary.demographics.ageRange}</div>
                      <div className="text-xs text-muted-foreground">
                        {beneficiary.demographics.gender}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(beneficiary)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(beneficiary.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isEditing 
                ? (language === 'en' ? 'Edit Beneficiary Group' : 'تعديل مجموعة المستفيدين')
                : (language === 'en' ? 'Add Beneficiary Group' : 'إضافة مجموعة المستفيدين')
              }
            </DialogTitle>
            <DialogDescription>
              {language === 'en' 
                ? 'Enter the details for this beneficiary group.'
                : 'أدخل تفاصيل هذه المجموعة من المستفيدين.'
              }
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="groupName" className="text-right">
                {language === 'en' ? 'Group Name' : 'اسم المجموعة'}
              </Label>
              <Input
                id="groupName"
                defaultValue={selectedBeneficiary?.groupName || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Enter group name' : 'أدخل اسم المجموعة'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">
                {language === 'en' ? 'Description' : 'الوصف'}
              </Label>
              <Textarea
                id="description"
                defaultValue={selectedBeneficiary?.description || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Describe this beneficiary group' : 'وصف هذه المجموعة من المستفيدين'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="count" className="text-right">
                {language === 'en' ? 'Count' : 'العدد'}
              </Label>
              <Input
                id="count"
                type="number"
                defaultValue={selectedBeneficiary?.count || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Number of beneficiaries' : 'عدد المستفيدين'}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="location" className="text-right">
                {language === 'en' ? 'Location' : 'الموقع'}
              </Label>
              <Input
                id="location"
                defaultValue={selectedBeneficiary?.location || ''}
                className="col-span-3"
                placeholder={language === 'en' ? 'Geographic location' : 'الموقع الجغرافي'}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Cancel' : 'إلغاء'}
            </Button>
            <Button onClick={() => setIsDialogOpen(false)}>
              {language === 'en' ? 'Save' : 'حفظ'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}