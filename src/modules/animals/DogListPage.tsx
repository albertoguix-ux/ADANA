import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAnimalType } from '@/contexts/AnimalTypeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  Dog, 
  MapPin, 
  Calendar,
  X
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getAnimals } from '@/services/dataService';
import type { AnimalStatus } from '@/types';

const statusLabels: Record<AnimalStatus, string> = {
  'available': 'Disponible',
  'adopted': 'Adoptado',
  'fostered': 'Acogida',
  'quarantine': 'Cuarentena',
  'medical-care': 'Cuidados',
  'pending-adoption': 'Pendiente'
};

const statusColors: Record<AnimalStatus, string> = {
  'available': 'bg-green-500',
  'adopted': 'bg-blue-500',
  'fostered': 'bg-purple-500',
  'quarantine': 'bg-red-500',
  'medical-care': 'bg-orange-500',
  'pending-adoption': 'bg-yellow-500'
};

export function DogListPage() {
  const { isAdmin } = useAuth();
  const { setAnimalType } = useAnimalType();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AnimalStatus | 'all'>('all');
  
  // Set animal type to dog when this page loads
  setAnimalType('dog');
  
  const dogs = getAnimals('dog');
  
  const filteredDogs = useMemo(() => {
    return dogs.filter(dog => {
      const matchesSearch = dog.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dog.breed.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          dog.location.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || dog.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [dogs, searchTerm, statusFilter]);

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Dog className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Perros</h1>
              <p className="text-muted-foreground">
                {filteredDogs.length} de {dogs.length} perros
              </p>
            </div>
          </div>
          
          {isAdmin && (
            <Link to="/animals/add">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Añadir Perro
              </Button>
            </Link>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, raza o ubicación..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as AnimalStatus | 'all')}
              className="px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="all">Todos los estados</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            
            {(searchTerm || statusFilter !== 'all') && (
              <Button
                variant="outline"
                size="icon"
                onClick={clearFilters}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Dogs Grid */}
        {filteredDogs.length === 0 ? (
          <div className="text-center py-12">
            <Dog className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron perros</h3>
            <p className="text-muted-foreground">Ajusta los filtros o añade un nuevo perro</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredDogs.map((dog) => (
              <Link key={dog.id} to={`/animals/${dog.id}`}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer overflow-hidden">
                  {/* Placeholder for image */}
                  <div className="aspect-video bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                    <Dog className="h-16 w-16 text-blue-400" />
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-semibold text-lg">{dog.name}</h3>
                      <Badge 
                        className={`${statusColors[dog.status]} text-white`}
                      >
                        {statusLabels[dog.status]}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3 w-3" />
                        <span>{dog.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3 w-3" />
                        <span>{dog.age || 'Edad desconocida'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{dog.breed}</span>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-1 flex-wrap">
                      {dog.isSterilized && (
                        <Badge variant="outline" className="text-xs">Esterilizado</Badge>
                      )}
                      {dog.isVaccinated && (
                        <Badge variant="outline" className="text-xs">Vacunado</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
