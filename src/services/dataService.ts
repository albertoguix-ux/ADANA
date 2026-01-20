import type { 
  Animal, 
  Person, 
  Task, 
  Medication, 
  MedicationLog, 
  FinanceRecord, 
  Document, 
  ShelterSettings,
  AnimalType,
  TransactionType,
  DocumentType
} from '@/types';
import { 
  mockDogs, 
  mockCats, 
  mockPeople, 
  mockTasks, 
  mockMedications, 
  mockMedicationLogs,
  mockFinances,
  mockDocuments,
  mockShelterSettings 
} from './mockData';

// Animals
export const getAnimals = (type?: AnimalType): Animal[] => {
  if (type === 'dog') return mockDogs;
  if (type === 'cat') return mockCats;
  return [...mockDogs, ...mockCats];
};

export const getAnimalById = (id: string): Animal | undefined => {
  return [...mockDogs, ...mockCats].find(animal => animal.id === id);
};

export const createAnimal = (animal: Omit<Animal, 'id' | 'createdAt' | 'updatedAt'>): Animal => {
  const newAnimal: Animal = {
    ...animal,
    id: `${animal.type}-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  if (animal.type === 'dog') {
    mockDogs.push(newAnimal);
  } else {
    mockCats.push(newAnimal);
  }
  
  return newAnimal;
};

export const updateAnimal = (id: string, updates: Partial<Animal>): Animal | undefined => {
  const allAnimals = [...mockDogs, ...mockCats];
  const index = allAnimals.findIndex(a => a.id === id);
  
  if (index === -1) return undefined;
  
  const updatedAnimal = {
    ...allAnimals[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  // Update in the correct array
  if (updatedAnimal.type === 'dog') {
    const dogIndex = mockDogs.findIndex(d => d.id === id);
    if (dogIndex !== -1) mockDogs[dogIndex] = updatedAnimal;
  } else {
    const catIndex = mockCats.findIndex(c => c.id === id);
    if (catIndex !== -1) mockCats[catIndex] = updatedAnimal;
  }
  
  return updatedAnimal;
};

// People
export const getPeople = (): Person[] => mockPeople;

export const getPersonById = (id: string): Person | undefined => {
  return mockPeople.find(person => person.id === id);
};

export const createPerson = (person: Omit<Person, 'id' | 'createdAt' | 'updatedAt'>): Person => {
  const newPerson: Person = {
    ...person,
    id: `person-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockPeople.push(newPerson);
  return newPerson;
};

export const updatePerson = (id: string, updates: Partial<Person>): Person | undefined => {
  const index = mockPeople.findIndex(p => p.id === id);
  if (index === -1) return undefined;
  
  const updatedPerson = {
    ...mockPeople[index],
    ...updates,
    updatedAt: new Date(),
  };
  mockPeople[index] = updatedPerson;
  return updatedPerson;
};

// Tasks
export const getTasks = (shift?: 'morning' | 'afternoon'): Task[] => {
  if (shift) return mockTasks.filter(task => task.shift === shift);
  return mockTasks;
};

export const getTaskById = (id: string): Task | undefined => {
  return mockTasks.find(task => task.id === id);
};

export const createTask = (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task => {
  const newTask: Task = {
    ...task,
    id: `task-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockTasks.push(newTask);
  return newTask;
};

export const updateTask = (id: string, updates: Partial<Task>): Task | undefined => {
  const index = mockTasks.findIndex(t => t.id === id);
  if (index === -1) return undefined;
  
  const updatedTask = {
    ...mockTasks[index],
    ...updates,
    updatedAt: new Date(),
  };
  mockTasks[index] = updatedTask;
  return updatedTask;
};

// Medications
export const getMedications = (shift?: 'morning' | 'afternoon'): Medication[] => {
  const meds = mockMedications.filter(med => med.isActive);
  if (shift) return meds.filter(med => med.shift === shift);
  return meds;
};

export const getMedicationById = (id: string): Medication | undefined => {
  return mockMedications.find(med => med.id === id);
};

export const createMedication = (medication: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>): Medication => {
  const newMedication: Medication = {
    ...medication,
    id: `med-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockMedications.push(newMedication);
  return newMedication;
};

export const updateMedication = (id: string, updates: Partial<Medication>): Medication | undefined => {
  const index = mockMedications.findIndex(m => m.id === id);
  if (index === -1) return undefined;
  
  const updatedMedication = {
    ...mockMedications[index],
    ...updates,
    updatedAt: new Date(),
  };
  mockMedications[index] = updatedMedication;
  return updatedMedication;
};

// Medication Logs
export const getMedicationLogs = (): MedicationLog[] => mockMedicationLogs;

export const createMedicationLog = (log: Omit<MedicationLog, 'id'>): MedicationLog => {
  const newLog: MedicationLog = {
    ...log,
    id: `log-${Date.now()}`,
  };
  mockMedicationLogs.push(newLog);
  return newLog;
};

// Finances
export const getFinances = (): FinanceRecord[] => mockFinances;

export const getFinancesByType = (type: TransactionType): FinanceRecord[] => {
  return mockFinances.filter(record => record.type === type);
};

export const createFinanceRecord = (record: Omit<FinanceRecord, 'id' | 'createdAt' | 'updatedAt'>): FinanceRecord => {
  const newRecord: FinanceRecord = {
    ...record,
    id: `fin-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockFinances.push(newRecord);
  return newRecord;
};

// Documents
export const getDocuments = (): Document[] => mockDocuments;

export const getDocumentsByType = (type: DocumentType): Document[] => {
  return mockDocuments.filter(doc => doc.type === type);
};

export const getExpiringDocuments = (days: number = 30): Document[] => {
  const today = new Date();
  const threshold = new Date(today.getTime() + days * 24 * 60 * 60 * 1000);
  
  return mockDocuments.filter(doc => 
    doc.isActive && 
    doc.expiryDate && 
    doc.expiryDate <= threshold &&
    doc.expiryDate >= today
  );
};

export const createDocument = (document: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>): Document => {
  const newDocument: Document = {
    ...document,
    id: `doc-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  mockDocuments.push(newDocument);
  return newDocument;
};

// Shelter Settings
export const getShelterSettings = (): ShelterSettings => mockShelterSettings;

export const updateShelterSettings = (updates: Partial<ShelterSettings>): ShelterSettings => {
  const updatedSettings = {
    ...mockShelterSettings,
    ...updates,
    updatedAt: new Date(),
  };
  Object.assign(mockShelterSettings, updatedSettings);
  return mockShelterSettings;
};
