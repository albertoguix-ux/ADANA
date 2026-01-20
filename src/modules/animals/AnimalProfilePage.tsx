import { useParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  ArrowLeft, 
  Edit, 
  Dog, 
  Cat, 
  MapPin, 
  Calendar, 
  Weight, 
  Palette, 
  FileText,
  Heart,
  Shield,
  Syringe,
  User,
  ClipboardList,
  Pill,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getAnimalById, getTasks, getMedications, updateAnimal } from '@/services/dataService';
import type { AnimalStatus } from '@/types';
import { toast } from 'sonner';

const statusLabels: Record<AnimalStatus, string> = {
  'available': 'Disponible',
  'adopted': 'Adoptado',
  'fostered': 'Acogida',
  'quarantine': 'Cuarentena',
  'medical-care': 'Cuidados Médicos',
  'pending-adoption': 'Pendiente de Adopción'
};

const statusColors: Record<AnimalStatus, string> = {
  'available': 'bg-green-500',
  'adopted': 'bg-blue-500',
  'fostered': 'bg-purple-500',
  'quarantine': 'bg-red-500',
  'medical-care': 'bg-orange-500',
  'pending-adoption': 'bg-yellow-500'
};

export function AnimalProfilePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [editedAnimal, setEditedAnimal] = useState<any>(null);
  
  if (!id) {
    return <div>Animal no encontrado</div>;
  }

  const animal = getAnimalById(id);
  
  if (!animal) {
    return <div>Animal no encontrado</div>;
  }

  const tasks = getTasks().filter(task => task.animalId === id);
  const medications = getMedications().filter(med => med.animalId === id);

  const handleSave = () => {
    if (editedAnimal) {
      updateAnimal(id, editedAnimal);
      toast.success('Datos del animal actualizados');
      setIsEditing(false);
      setEditedAnimal(null);
    }
  };

  const handleEdit = () => {
    setEditedAnimal({ ...animal });
    setIsEditing(true);
  };

  const handleCancel = () => {
    setEditedAnimal(null);
    setIsEditing(false);
  };

  const handleChange = (field: string, value: any) => {
    setEditedAnimal((prev: any) => ({ ...prev, [field]: value }));
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'No especificado';
    return date.toLocaleDateString('es-ES');
  };

  const calculateAge = (birthDate?: Date) => {
    if (!birthDate) return 'Edad desconocida';
    const today = new Date();
    const years = today.getFullYear() - birthDate.getFullYear();
    const months = today.getMonth() - birthDate.getMonth();
    
    if (years === 0) {
      return months <= 1 ? '1 mes' : `${months} meses`;
    }
    return years === 1 ? '1 año' : `${years} años`;
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-3">
              {animal.type === 'dog' ? (
                <Dog className="h-8 w-8 text-blue-600" />
              ) : (
                <Cat className="h-8 w-8 text-orange-600" />
              )}
              <div>
                <h1 className="text-2xl font-bold">
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedAnimal?.name || ''}
                      onChange={(e) => handleChange('name', e.target.value)}
                      className="border rounded px-2 py-1"
                    />
                  ) : (
                    animal.name
                  )}
                </h1>
                <p className="text-muted-foreground">{animal.breed}</p>
              </div>
            </div>
          </div>
          
          {isAdmin && (
            <div className="flex gap-2">
              {isEditing ? (
                <>
                  <Button variant="outline" onClick={handleCancel}>
                    Cancelar
                  </Button>
                  <Button onClick={handleSave}>
                    Guardar
                  </Button>
                </>
              ) : (
                <Button onClick={handleEdit}>
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              )}
            </div>
          )}
        </div>

        {/* Basic Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Información General
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Ubicación</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAnimal?.location || ''}
                        onChange={(e) => handleChange('location', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.location}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Edad</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAnimal?.age || ''}
                        onChange={(e) => handleChange('age', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.age || calculateAge(animal.birthDate)}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Weight className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Peso</p>
                    {isEditing ? (
                      <input
                        type="number"
                        value={editedAnimal?.weight || ''}
                        onChange={(e) => handleChange('weight', parseFloat(e.target.value))}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.weight ? `${animal.weight} kg` : 'No especificado'}</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Palette className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Color</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAnimal?.color || ''}
                        onChange={(e) => handleChange('color', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.color}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Fecha de ingreso</p>
                    <p className="font-medium">{formatDate(animal.intakeDate)}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Razón de ingreso</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAnimal?.intakeReason || ''}
                        onChange={(e) => handleChange('intakeReason', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.intakeReason}</p>
                    )}
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Shield className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Estado</p>
                    {isEditing ? (
                      <select
                        value={editedAnimal?.status || ''}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      >
                        {Object.entries(statusLabels).map(([value, label]) => (
                          <option key={value} value={value}>{label}</option>
                        ))}
                      </select>
                    ) : (
                      <Badge className={`${statusColors[animal.status]} text-white mt-1`}>
                        {statusLabels[animal.status]}
                      </Badge>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Syringe className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Microchip</p>
                    {isEditing ? (
                      <input
                        type="text"
                        value={editedAnimal?.microchipNumber || ''}
                        onChange={(e) => handleChange('microchipNumber', e.target.value)}
                        className="border rounded px-2 py-1 w-full"
                      />
                    ) : (
                      <p className="font-medium">{animal.microchipNumber || 'No microchip'}</p>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <User className="h-5 w-5 text-muted-foreground" />
                  <div>
                    <p className="text-sm text-muted-foreground">Género</p>
                    <p className="font-medium capitalize">{animal.gender === 'male' ? 'Macho' : 'Hembra'}</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="description" className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5">
            <TabsTrigger value="description">Descripción</TabsTrigger>
            <TabsTrigger value="health">Salud</TabsTrigger>
            <TabsTrigger value="behavior">Comportamiento</TabsTrigger>
            <TabsTrigger value="tasks">Tareas</TabsTrigger>
            <TabsTrigger value="medications">Medicación</TabsTrigger>
          </TabsList>

          <TabsContent value="description">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Descripción
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <textarea
                    value={editedAnimal?.description || ''}
                    onChange={(e) => handleChange('description', e.target.value)}
                    className="border rounded px-3 py-2 w-full min-h-[100px]"
                  />
                ) : (
                  <p className="text-muted-foreground">{animal.description}</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Notas de Salud
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${animal.isSterilized ? 'text-green-500' : 'text-gray-300'}`} />
                    <span>Esterilizado</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${animal.isVaccinated ? 'text-green-500' : 'text-gray-300'}`} />
                    <span>Vacunado</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className={`h-5 w-5 ${animal.isDewormed ? 'text-green-500' : 'text-gray-300'}`} />
                    <span>Desparasitado</span>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t">
                  <h4 className="font-medium mb-2">Notas adicionales:</h4>
                  {isEditing ? (
                    <textarea
                      value={editedAnimal?.healthNotes || ''}
                      onChange={(e) => handleChange('healthNotes', e.target.value)}
                      className="border rounded px-3 py-2 w-full min-h-[100px]"
                    />
                  ) : (
                    <p className="text-muted-foreground">{animal.healthNotes || 'Sin notas adicionales'}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="behavior">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Comportamiento
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isEditing ? (
                  <textarea
                    value={editedAnimal?.behaviorNotes || ''}
                    onChange={(e) => handleChange('behaviorNotes', e.target.value)}
                    className="border rounded px-3 py-2 w-full min-h-[100px]"
                  />
                ) : (
                  <p className="text-muted-foreground">{animal.behaviorNotes || 'Sin notas de comportamiento'}</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="h-5 w-5" />
                  Tareas Asignadas ({tasks.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tasks.length === 0 ? (
                  <p className="text-muted-foreground">No hay tareas asignadas para este animal.</p>
                ) : (
                  <div className="space-y-3">
                    {tasks.map((task) => (
                      <div key={task.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{task.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {task.shift === 'morning' ? 'Turno Mañana' : 'Turno Tarde'} • {task.dueDate.toLocaleDateString('es-ES')}
                          </p>
                        </div>
                        <Badge 
                          variant={task.status === 'completed' ? 'default' : 'outline'}
                          className={task.status === 'completed' ? 'bg-green-500' : ''}
                        >
                          {task.status === 'completed' ? 'Completada' : task.status === 'in-progress' ? 'En progreso' : 'Pendiente'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="medications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Pill className="h-5 w-5" />
                  Medicación Activa ({medications.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {medications.length === 0 ? (
                  <p className="text-muted-foreground">No hay medicación activa para este animal.</p>
                ) : (
                  <div className="space-y-3">
                    {medications.map((med) => (
                      <div key={med.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <p className="font-medium">{med.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {med.dosage} • {med.frequency} • {med.shift === 'morning' ? 'Mañana' : 'Tarde'}
                          </p>
                        </div>
                        <Badge variant="outline">
                          {med.isActive ? 'Activo' : 'Inactivo'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
