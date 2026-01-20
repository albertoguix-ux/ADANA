import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Plus, 
  Search, 
  User, 
  Mail, 
  Phone,
  MapPin,
  X,
  CheckCircle2,
  Circle
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getPeople, createPerson, updatePerson } from '@/services/dataService';
import type { Person, PersonType } from '@/types';
import { toast } from 'sonner';

const typeLabels: Record<PersonType, string> = {
  'volunteer': 'Voluntario',
  'veterinarian': 'Veterinario',
  'adopter': 'Adoptante',
  'donor': 'Donante',
  'foster': 'Acogida'
};

const typeColors: Record<PersonType, string> = {
  'volunteer': 'bg-blue-500',
  'veterinarian': 'bg-green-500',
  'adopter': 'bg-purple-500',
  'donor': 'bg-orange-500',
  'foster': 'bg-pink-500'
};

export function PeoplePage() {
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<PersonType | 'all'>('all');
  const [showAddPerson, setShowAddPerson] = useState(false);
  const [newPerson, setNewPerson] = useState<Partial<Person>>({
    fullName: '',
    email: '',
    phone: '',
    address: '',
    type: 'volunteer',
    notes: '',
    isActive: true,
  });

  const people = getPeople();
  
  const filteredPeople = useMemo(() => {
    return people.filter(person => {
      const matchesSearch = person.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          person.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          person.phone.includes(searchTerm);
      const matchesType = typeFilter === 'all' || person.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [people, searchTerm, typeFilter]);

  const handleAddPerson = () => {
    if (!newPerson.fullName || !newPerson.email || !newPerson.phone) {
      toast.error('Por favor, completa los campos obligatorios');
      return;
    }

    createPerson({
      fullName: newPerson.fullName,
      email: newPerson.email,
      phone: newPerson.phone,
      address: newPerson.address,
      type: newPerson.type as PersonType,
      notes: newPerson.notes,
      isActive: newPerson.isActive || true,
    });

    toast.success(`${typeLabels[newPerson.type as PersonType]} añadido correctamente`);
    setShowAddPerson(false);
    setNewPerson({
      fullName: '',
      email: '',
      phone: '',
      address: '',
      type: 'volunteer',
      notes: '',
      isActive: true,
    });
  };

  const handleToggleActive = (personId: string, currentStatus: boolean) => {
    updatePerson(personId, { isActive: !currentStatus });
    toast.success(!currentStatus ? 'Persona activada' : 'Persona desactivada');
  };

  const clearFilters = () => {
    setSearchTerm('');
    setTypeFilter('all');
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold">Personas</h1>
              <p className="text-muted-foreground">
                {filteredPeople.length} de {people.length} personas registradas
              </p>
            </div>
          </div>
          
          {isAdmin && (
            <Button onClick={() => setShowAddPerson(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Añadir Persona
            </Button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, email o teléfono..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as PersonType | 'all')}
              className="px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="all">Todos los tipos</option>
              {Object.entries(typeLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            
            {(searchTerm || typeFilter !== 'all') && (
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

        {/* People Grid */}
        {filteredPeople.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No se encontraron personas</h3>
            <p className="text-muted-foreground">Ajusta los filtros o añade una nueva persona</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPeople.map((person) => (
              <Card key={person.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{person.fullName}</h3>
                        <Badge className={`${typeColors[person.type]} text-white text-xs`}>
                          {typeLabels[person.type]}
                        </Badge>
                      </div>
                    </div>
                    <button
                      onClick={() => handleToggleActive(person.id, person.isActive)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      {person.isActive ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <Circle className="h-5 w-5 text-gray-400" />
                      )}
                    </button>
                  </div>
                  
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="truncate">{person.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{person.phone}</span>
                    </div>
                    {person.address && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        <span className="truncate">{person.address}</span>
                      </div>
                    )}
                  </div>
                  
                  {person.notes && (
                    <p className="text-xs text-muted-foreground mt-3 italic">
                      {person.notes}
                    </p>
                  )}
                  
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        Registrado: {person.createdAt.toLocaleDateString('es-ES')}
                      </span>
                      <Badge variant={person.isActive ? 'default' : 'secondary'}>
                        {person.isActive ? 'Activo' : 'Inactivo'}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Add Person Modal */}
      {showAddPerson && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Añadir Persona</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="personName">Nombre completo *</Label>
                <Input
                  id="personName"
                  value={newPerson.fullName}
                  onChange={(e) => setNewPerson(prev => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Nombre completo"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="personEmail">Email *</Label>
                  <Input
                    id="personEmail"
                    type="email"
                    value={newPerson.email}
                    onChange={(e) => setNewPerson(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="email@ejemplo.com"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="personPhone">Teléfono *</Label>
                  <Input
                    id="personPhone"
                    value={newPerson.phone}
                    onChange={(e) => setNewPerson(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="612345678"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="personType">Tipo *</Label>
                <select
                  id="personType"
                  value={newPerson.type}
                  onChange={(e) => setNewPerson(prev => ({ ...prev, type: e.target.value as PersonType }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="personAddress">Dirección</Label>
                <Input
                  id="personAddress"
                  value={newPerson.address}
                  onChange={(e) => setNewPerson(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Calle, ciudad..."
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="personNotes">Notas</Label>
                <textarea
                  id="personNotes"
                  value={newPerson.notes}
                  onChange={(e) => setNewPerson(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Información adicional..."
                  className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddPerson(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddPerson}>
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Persona
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
