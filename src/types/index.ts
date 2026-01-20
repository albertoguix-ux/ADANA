// Base types
export type AnimalType = 'dog' | 'cat';
export type UserRole = 'admin' | 'volunteer';
export type Shift = 'morning' | 'afternoon';

// Person types
export type PersonType = 'volunteer' | 'veterinarian' | 'adopter' | 'donor' | 'foster';

// Animal status
export type AnimalStatus = 
  | 'available' 
  | 'adopted' 
  | 'fostered' 
  | 'quarantine' 
  | 'medical-care' 
  | 'pending-adoption';

// Task types
export type TaskCategory = 
  | 'feeding' 
  | 'cleaning' 
  | 'walking' 
  | 'socialization' 
  | 'grooming' 
  | 'vet-appointment' 
  | 'admin';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';

// Finance types
export type TransactionType = 'income' | 'expense';
export type IncomeCategory = 
  | 'donation' 
  | 'adoption-fee' 
  | 'fundraising' 
  | 'grant' 
  | 'membership' 
  | 'other-income';

export type ExpenseCategory = 
  | 'food' 
  | 'veterinary' 
  | 'medications' 
  | 'supplies' 
  | 'utilities' 
  | 'maintenance' 
  | 'staff' 
  | 'insurance' 
  | 'transport' 
  | 'other-expense';

// Document types
export type DocumentType = 
  | 'vaccination' 
  | 'medical-record' 
  | 'adoption-contract' 
  | 'volunteer-agreement' 
  | 'insurance' 
  | 'license' 
  | 'other';

// User
export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

// Person (volunteers, veterinarians, adopters, donors, fosters)
export interface Person {
  id: string;
  type: PersonType;
  fullName: string;
  email: string;
  phone: string;
  address?: string;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Animal
export interface Animal {
  id: string;
  name: string;
  type: AnimalType;
  species: string;
  breed: string;
  gender: 'male' | 'female';
  birthDate?: Date;
  age?: string;
  weight?: number;
  color: string;
  distinctiveFeatures: string;
  status: AnimalStatus;
  intakeDate: Date;
  intakeReason: string;
  description: string;
  behaviorNotes: string;
  healthNotes: string;
  isSterilized: boolean;
  isVaccinated: boolean;
  isDewormed: boolean;
  microchipNumber?: string;
  location: string;
  volunteerIds: string[];
  veterinarianIds: string[];
  adopterId?: string;
  fosterId?: string;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Task
export interface Task {
  id: string;
  title: string;
  description: string;
  category: TaskCategory;
  priority: TaskPriority;
  status: TaskStatus;
  animalId?: string;
  assignedToId: string;
  shift: Shift;
  dueDate: Date;
  completedAt?: Date;
  notes?: string;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Medication
export interface Medication {
  id: string;
  animalId: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: Date;
  endDate?: Date;
  shift: Shift;
  prescribedById: string;
  administeredBy?: string;
  lastAdministered?: Date;
  nextDue?: Date;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Medication Log
export interface MedicationLog {
  id: string;
  medicationId: string;
  animalId: string;
  administeredById: string;
  administeredAt: Date;
  shift: Shift;
  notes?: string;
}

// Finance Record
export interface FinanceRecord {
  id: string;
  type: TransactionType;
  category: IncomeCategory | ExpenseCategory;
  amount: number;
  description: string;
  date: Date;
  personId?: string;
  animalId?: string;
  reference?: string;
  isRecurring: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Document
export interface Document {
  id: string;
  type: DocumentType;
  title: string;
  description?: string;
  fileUrl?: string;
  issueDate?: Date;
  expiryDate?: Date;
  animalId?: string;
  personId?: string;
  isActive: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
}

// Shelter Settings
export interface ShelterSettings {
  id: string;
  shelterName: string;
  address: string;
  phone: string;
  email: string;
  website?: string;
  taxId?: string;
  bankAccount?: string;
  morningShiftStart: string;
  morningShiftEnd: string;
  afternoonShiftStart: string;
  afternoonShiftEnd: string;
  maxDogCapacity: number;
  maxCatCapacity: number;
  updatedAt: Date;
}

// Dashboard stats
export interface DashboardStats {
  totalDogs: number;
  totalCats: number;
  availableDogs: number;
  availableCats: number;
  pendingTasks: number;
  activeMedications: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  expiringDocuments: number;
}
