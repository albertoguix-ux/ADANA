import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Pill, 
  Plus, 
  Clock, 
  AlertTriangle,
  CheckCircle2,
  X,
  Calendar,
  User,
  FileText
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getMedications, createMedication, updateMedication, getAnimals, getPeople } from '@/services/dataService';
import type { Medication, Shift } from '@/types';
import { toast } from 'sonner';

export function MedicationBoardPage() {
  const { user, isAdmin } = useAuth();
  const [activeShift, setActiveShift] = useState<Shift>('morning');
  const [showAddMedication, setShowAddMedication] = useState(false);
  const [newMedication, setNewMedication] = useState<Partial<Medication>>({
    name: '',
    dosage: '',
    frequency: '',
    animalId: '',
    prescribedById: '',
    shift: 'morning',
    startDate: new Date(),
    endDate: undefined,
    notes: '',
  });

  const medications = getMedications(activeShift);
  const animals = getAnimals();
  const veterinarians = getPeople().filter(p => p.type === 'veterinarian');

  const dueMedications = medications.filter(med => {
    if (!med.nextDue) return false;
    const today = new Date();
    const nextDue = new Date(med.nextDue);
    return nextDue <= today && med.isActive;
  });

  const upcomingMedications = medications.filter(med => {
    if (!med.nextDue) return false;
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextDue = new Date(med.nextDue);
    return nextDue > today && nextDue <= tomorrow && med.isActive;
  });

  const handleAddMedication = () => {
    if (!newMedication.name || !newMedication.animalId || !newMedication.prescribedById) {
      toast.error('Por favor, completa todos los campos obligatorios');
      return;
    }

    createMedication({
      name: newMedication.name,
      dosage: newMedication.dosage || '',
      frequency: newMedication.frequency || '',
      animalId: newMedication.animalId,
      prescribedById: newMedication.prescribedById,
      shift: newMedication.shift as Shift,
      startDate: newMedication.startDate || new Date(),
      endDate: newMedication.endDate,
      notes: newMedication.notes,
      isActive: true,
    });

    toast.success('Medicación añadida correctamente');
    setShowAddMedication(false);
    setNewMedication({
      name: '',
      dosage: '',
      frequency: '',
      animalId: '',
      prescribedById: '',
      shift: 'morning',
      startDate: new Date(),
      endDate: undefined,
      notes: '',
    });
  };

  const handleAdminister = (medicationId: string) => {
    updateMedication(medicationId, {
      lastAdministered: new Date(),
      nextDue: new Date(Date.now() + 12 * 60 * 60 * 1000), // Add 12 hours for demo
      administeredBy: user!.id,
    });
    toast.success('Medicación administrada correctamente');
  };

  const handleStopMedication = (medicationId: string) => {
    updateMedication(medicationId, {
      isActive: false,
      endDate: new Date(),
    });
    toast.success('Medicación finalizada');
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'No especificado';
    return date.toLocaleDateString('es-ES');
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Pill className="h-8 w-8 text-green-600" />
            <div>
              <h1 className="text-2xl font-bold">Control de Medicación</h1>
              <p className="text-muted-foreground">
                {medications.length} tratamientos activos para el turno de {activeShift === 'morning' ? 'mañana' : 'tarde'}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            <div className="flex bg-muted rounded-lg p-1">
              <button
                onClick={() => setActiveShift('morning')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeShift === 'morning'
                    ? 'bg-background shadow-sm'
                    : 'hover:bg-muted-foreground/10'
                }`}
              >
                <Clock className="h-4 w-4 inline mr-1" />
                Turno Mañana
              </button>
              <button
                onClick={() => setActiveShift('afternoon')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  activeShift === 'afternoon'
                    ? 'bg-background shadow-sm'
                    : 'hover:bg-muted-foreground/10'
                }`}
              >
                <Clock className="h-4 w-4 inline mr-1" />
                Turno Tarde
              </button>
            </div>
            
            {isAdmin && (
              <Button onClick={() => setShowAddMedication(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Medicación
              </Button>
            )}
          </div>
        </div>

        {/* Alerts */}
        {dueMedications.length > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                Medicación Pendiente ({dueMedications.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-600 mb-4">
                Las siguientes medicaciones deben administrarse ahora:
              </p>
              <div className="space-y-2">
                {dueMedications.map((med) => {
                  const animal = animals.find(a => a.id === med.animalId);
                  return (
                    <div key={med.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {animal?.name} • {med.dosage}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => handleAdminister(med.id)}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-1" />
                        Administrar
                      </Button>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {upcomingMedications.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-yellow-600">
                <Calendar className="h-5 w-5" />
                Próxima Medicación ({upcomingMedications.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {upcomingMedications.map((med) => {
                  const animal = animals.find(a => a.id === med.animalId);
                  return (
                    <div key={med.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium">{med.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {animal?.name} • {med.dosage} • Próxima: {formatDate(med.nextDue)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Medications List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Tratamientos Activos ({medications.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {medications.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No hay medicación activa para este turno
              </p>
            ) : (
              <div className="space-y-3">
                {medications.map((med) => {
                  const animal = animals.find(a => a.id === med.animalId);
                  const vet = veterinarians.find(v => v.id === med.prescribedById);
                  
                  return (
                    <div key={med.id} className="p-4 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{med.name}</h4>
                          <p className="text-sm text-muted-foreground">
                            {animal?.name} • {med.dosage}
                          </p>
                        </div>
                        <Badge variant="outline">{med.shift === 'morning' ? 'Mañana' : 'Tarde'}</Badge>
                      </div>
                      
                      <div className="grid gap-2 text-sm mb-3">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-muted-foreground" />
                          <span>Prescrito por: {vet?.fullName || 'No especificado'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Inicio: {formatDate(med.startDate)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {med.nextDue 
                              ? `Próxima dosis: ${formatDate(med.nextDue)}`
                              : 'Sin próxima dosis programada'
                            }
                          </span>
                        </div>
                        {med.lastAdministered && (
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-500" />
                            <span>Última administración: {formatDate(med.lastAdministered)}</span>
                          </div>
                        )}
                      </div>
                      
                      {med.notes && (
                        <p className="text-sm text-muted-foreground italic mb-3">
                          {med.notes}
                        </p>
                      )}
                      
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleAdminister(med.id)}
                          disabled={!med.nextDue || med.nextDue > new Date()}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Administrar
                        </Button>
                        
                        {isAdmin && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleStopMedication(med.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Finalizar
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Medication Modal */}
      {showAddMedication && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Nueva Medicación</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="medName">Nombre del medicamento *</Label>
                <Input
                  id="medName"
                  value={newMedication.name}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ej: Carprofeno 50mg"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="medDosage">Dosis *</Label>
                <Input
                  id="medDosage"
                  value={newMedication.dosage}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, dosage: e.target.value }))}
                  placeholder="Ej: 1 comprimido cada 12 horas"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="medFrequency">Frecuencia *</Label>
                <Input
                  id="medFrequency"
                  value={newMedication.frequency}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, frequency: e.target.value }))}
                  placeholder="Ej: Cada 12 horas"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="medAnimal">Animal *</Label>
                  <select
                    id="medAnimal"
                    value={newMedication.animalId}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, animalId: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="">Seleccionar animal</option>
                    {animals.map((animal) => (
                      <option key={animal.id} value={animal.id}>
                        {animal.name} ({animal.type === 'dog' ? 'Perro' : 'Gato'})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="medVet">Veterinario *</Label>
                  <select
                    id="medVet"
                    value={newMedication.prescribedById}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, prescribedById: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="">Seleccionar veterinario</option>
                    {veterinarians.map((vet) => (
                      <option key={vet.id} value={vet.id}>{vet.fullName}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="medShift">Turno</Label>
                  <select
                    id="medShift"
                    value={newMedication.shift}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, shift: e.target.value as Shift }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="morning">Mañana</option>
                    <option value="afternoon">Tarde</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="medStartDate">Fecha inicio</Label>
                  <Input
                    id="medStartDate"
                    type="date"
                    value={newMedication.startDate ? new Date(newMedication.startDate).toISOString().split('T')[0] : ''}
                    onChange={(e) => setNewMedication(prev => ({ ...prev, startDate: new Date(e.target.value) }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="medNotes">Notas</Label>
                <textarea
                  id="medNotes"
                  value={newMedication.notes}
                  onChange={(e) => setNewMedication(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Instrucciones adicionales..."
                  className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                />
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddMedication(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddMedication}>
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Medicación
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
