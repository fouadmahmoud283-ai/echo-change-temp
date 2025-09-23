export interface DemoProject {
  id: string;
  projectId: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'Ongoing' | 'Completed' | 'Planned';
  owner: string;
  beneficiaries: number;
  indicatorsCount: number;
  budget: number;
  currency: string;
  donor: string;
  location: string;
}

export const demoProjects: DemoProject[] = [
  {
    id: '1',
    projectId: 'PRJ-001',
    name: 'Education for All Initiative',
    startDate: '2024-01-15',
    endDate: '2025-12-31',
    status: 'Ongoing',
    owner: 'Sarah Johnson',
    beneficiaries: 2500,
    indicatorsCount: 8,
    budget: 150000,
    currency: 'USD',
    donor: 'World Education Fund',
    location: 'Kenya, Nairobi'
  },
  {
    id: '2',
    projectId: 'PRJ-002',
    name: 'Healthcare Outreach 2025',
    startDate: '2025-03-01',
    endDate: '2026-02-28',
    status: 'Planned',
    owner: 'Dr. Michael Chen',
    beneficiaries: 8500,
    indicatorsCount: 6,
    budget: 280000,
    currency: 'USD',
    donor: 'Global Health Alliance',
    location: 'Tanzania, Dar es Salaam'
  },
  {
    id: '3',
    projectId: 'PRJ-003',
    name: 'Green Energy Pilot',
    startDate: '2023-06-01',
    endDate: '2024-05-31',
    status: 'Completed',
    owner: 'Ahmed Hassan',
    beneficiaries: 1200,
    indicatorsCount: 10,
    budget: 95000,
    currency: 'USD',
    donor: 'Renewable Energy Foundation',
    location: 'Morocco, Marrakech'
  },
  {
    id: '4',
    projectId: 'PRJ-004',
    name: 'Clean Water Access Program',
    startDate: '2024-02-01',
    endDate: '2025-08-15',
    status: 'Ongoing',
    owner: 'Maria Rodriguez',
    beneficiaries: 5800,
    indicatorsCount: 7,
    budget: 320000,
    currency: 'EUR',
    donor: 'EU Development Fund',
    location: 'Guatemala, Quetzaltenango'
  },
  {
    id: '5',
    projectId: 'PRJ-005',
    name: 'Youth Skills Development',
    startDate: '2023-09-01',
    endDate: '2024-08-31',
    status: 'Completed',
    owner: 'James Wilson',
    beneficiaries: 950,
    indicatorsCount: 9,
    budget: 75000,
    currency: 'USD',
    donor: 'Youth Empowerment Trust',
    location: 'Nigeria, Lagos'
  },
  {
    id: '6',
    projectId: 'PRJ-006',
    name: 'Digital Literacy Campaign',
    startDate: '2024-04-15',
    endDate: '2025-03-31',
    status: 'Ongoing',
    owner: 'Priya Sharma',
    beneficiaries: 3200,
    indicatorsCount: 5,
    budget: 110000,
    currency: 'USD',
    donor: 'Tech for Good Foundation',
    location: 'India, Mumbai'
  },
  {
    id: '7',
    projectId: 'PRJ-007',
    name: 'Food Security Initiative',
    startDate: '2025-01-01',
    endDate: '2027-12-31',
    status: 'Planned',
    owner: 'Robert Kim',
    beneficiaries: 12000,
    indicatorsCount: 8,
    budget: 450000,
    currency: 'USD',
    donor: 'International Food Aid',
    location: 'Bangladesh, Dhaka'
  },
  {
    id: '8',
    projectId: 'PRJ-008',
    name: 'Women Empowerment Hub',
    startDate: '2024-05-01',
    endDate: '2025-04-30',
    status: 'Ongoing',
    owner: 'Fatima Al-Zahra',
    beneficiaries: 1800,
    indicatorsCount: 6,
    budget: 85000,
    currency: 'USD',
    donor: 'Gender Equality Fund',
    location: 'Jordan, Amman'
  },
  {
    id: '9',
    projectId: 'PRJ-009',
    name: 'Community Infrastructure Project',
    startDate: '2023-01-15',
    endDate: '2024-01-14',
    status: 'Completed',
    owner: 'Carlos Mendoza',
    beneficiaries: 7500,
    indicatorsCount: 4,
    budget: 200000,
    currency: 'USD',
    donor: 'Infrastructure Development Bank',
    location: 'Peru, Cusco'
  },
  {
    id: '10',
    projectId: 'PRJ-010',
    name: 'Mental Health Support Network',
    startDate: '2025-06-01',
    endDate: '2026-12-31',
    status: 'Planned',
    owner: 'Dr. Lisa Thompson',
    beneficiaries: 2200,
    indicatorsCount: 7,
    budget: 135000,
    currency: 'CAD',
    donor: 'Mental Health Foundation',
    location: 'Philippines, Manila'
  }
];