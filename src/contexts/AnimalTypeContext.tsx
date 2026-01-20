import { createContext, useContext, useState, type ReactNode } from 'react';
import type { AnimalType } from '@/types';

interface AnimalTypeContextType {
  animalType: AnimalType;
  setAnimalType: (type: AnimalType) => void;
  isDogMode: boolean;
  isCatMode: boolean;
}

const AnimalTypeContext = createContext<AnimalTypeContextType | undefined>(undefined);

export function AnimalTypeProvider({ children }: { children: ReactNode }) {
  const [animalType, setAnimalType] = useState<AnimalType>('dog');

  const isDogMode = animalType === 'dog';
  const isCatMode = animalType === 'cat';

  return (
    <AnimalTypeContext.Provider
      value={{
        animalType,
        setAnimalType,
        isDogMode,
        isCatMode,
      }}
    >
      {children}
    </AnimalTypeContext.Provider>
  );
}

export function useAnimalType() {
  const context = useContext(AnimalTypeContext);
  if (context === undefined) {
    throw new Error('useAnimalType must be used within an AnimalTypeProvider');
  }
  return context;
}
