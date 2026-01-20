import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAnimalType } from '@/contexts/AnimalTypeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft, 
  Dog, 
  Cat, 
  FileText,
  Heart,
  Shield,
  Save,
  Loader2
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { createAnimal } from '@/services/dataService';
import type { AnimalStatus } from '@/types';
import { toast } from 'sonner';

interface FormData {
  name: string;
  species: string;
  breed: string;
  gender: 'male' | 'female';
  age: string;
  weight: string;
  color: string;
  distinctiveFeatures: string;
  status: AnimalStatus;
  intakeDate: string;
  intakeReason: string;
  description: string;
  behaviorNotes: string;
  healthNotes: string;
  isSterilized: boolean;
  isVaccinated: boolean;
  isDewormed: boolean;
  microchipNumber: string;
  location: string;
}

export function AddAnimalPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animalType, isDogMode } = useAnimalType();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<FormData>({
    name: '',
    species: isDogMode ? 'Canis familiaris' : 'Felis catus',
    breed: '',
    gender: 'male',
    age: '',
    weight: '',
    color: '',
    distinctiveFeatures: '',
    status: 'available',
    intakeDate: new Date().toISOString().split('T')[0],
    intakeReason: '',
    description: '',
    behaviorNotes: '',
    healthNotes: '',
    isSterilized: false,
    isVaccinated: false,
    isDewormed: false,
    microchipNumber: '',
    location: '',
  });

  const handleChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.breed || !formData.location) {
      toast.error('Por favor, completa los campos obligatorios');
      return;
    }

    setIsSubmitting(true);

    try {
      const newAnimal = createAnimal({
        name: formData.name,
        type: animalType,
        species: formData.species,
        breed: formData.breed,
        gender: formData.gender,
        age: formData.age || undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        color: formData.color,
        distinctiveFeatures: formData.distinctiveFeatures,
        status: formData.status,
        intakeDate: new Date(formData.intakeDate),
        intakeReason: formData.intakeReason,
        description: formData.description,
        behaviorNotes: formData.behaviorNotes,
        healthNotes: formData.healthNotes,
        isSterilized: formData.isSterilized,
        isVaccinated: formData.isVaccinated,
        isDewormed: formData.isDewormed,
        microchipNumber: formData.microchipNumber || undefined,
        location: formData.location,
        volunteerIds: user?.id ? [user.id] : [],
        veterinarianIds: [],
        images: [],
      });

      toast.success(`${isDogMode ? 'Perro' : 'Gato'} añadido correctamente`);
      navigate(`/animals/${newAnimal.id}`);
    } catch (error) {
      toast.error('Error al añadir el animal');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex items-center gap-3">
            {isDogMode ? (
              <Dog className="h-8 w-8 text-blue-600" />
            ) : (
              <Cat className="h-8 w-8 text-orange-600" />
            )}
            <h1 className="text-2xl font-bold">
              Añadir {isDogMode ? 'Perro' : 'Gato'}
            </h1>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Información Básica
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Nombre del animal"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="breed">Raza *</Label>
                  <Input
                    id="breed"
                    value={formData.breed}
                    onChange={(e) => handleChange('breed', e.target.value)}
                    placeholder="Raza"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="gender">Género</Label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => handleChange('gender', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="male">Macho</option>
                    <option value="female">Hembra</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="age">Edad</Label>
                  <Input
                    id="age"
                    value={formData.age}
                    onChange={(e) => handleChange('age', e.target.value)}
                    placeholder="Ej: 2 años"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="weight">Peso (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    value={formData.weight}
                    onChange={(e) => handleChange('weight', e.target.value)}
                    placeholder="Ej: 15.5"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <Input
                    id="color"
                    value={formData.color}
                    onChange={(e) => handleChange('color', e.target.value)}
                    placeholder="Ej: Marrón con manchas blancas"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="location">Ubicación *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => handleChange('location', e.target.value)}
                    placeholder="Ej: Kennel A-1"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="status">Estado</Label>
                  <select
                    id="status"
                    value={formData.status}
                    onChange={(e) => handleChange('status', e.target.value)}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="available">Disponible</option>
                    <option value="adopted">Adoptado</option>
                    <option value="fostered">Acogida</option>
                    <option value="quarantine">Cuarentena</option>
                    <option value="medical-care">Cuidados Médicos</option>
                    <option value="pending-adoption">Pendiente de Adopción</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="intakeDate">Fecha de ingreso</Label>
                  <Input
                    id="intakeDate"
                    type="date"
                    value={formData.intakeDate}
                    onChange={(e) => handleChange('intakeDate', e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="microchipNumber">Número de microchip</Label>
                  <Input
                    id="microchipNumber"
                    value={formData.microchipNumber}
                    onChange={(e) => handleChange('microchipNumber', e.target.value)}
                    placeholder="ES123456789012345"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="distinctiveFeatures">Características distintivas</Label>
                <Input
                  id="distinctiveFeatures"
                  value={formData.distinctiveFeatures}
                  onChange={(e) => handleChange('distinctiveFeatures', e.target.value)}
                  placeholder="Ej: Cicatriz en la pata izquierda, collar rojo"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="intakeReason">Razón de ingreso *</Label>
                <Input
                  id="intakeReason"
                  value={formData.intakeReason}
                  onChange={(e) => handleChange('intakeReason', e.target.value)}
                  placeholder="Ej: Abandono, rescate de la calle"
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Health Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Información de Salud
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isSterilized"
                    checked={formData.isSterilized}
                    onChange={(e) => handleChange('isSterilized', e.target.checked)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isSterilized" className="font-normal">Esterilizado</Label>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isVaccinated"
                    checked={formData.isVaccinated}
                    onChange={(e) => handleChange('isVaccinated', e.target.checked)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isVaccinated" className="font-normal">Vacunado</Label>
                </div>
                
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isDewormed"
                    checked={formData.isDewormed}
                    onChange={(e) => handleChange('isDewormed', e.target.checked)}
                    className="h-4 w-4"
                  />
                  <Label htmlFor="isDewormed" className="font-normal">Desparasitado</Label>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="healthNotes">Notas de salud</Label>
                <textarea
                  id="healthNotes"
                  value={formData.healthNotes}
                  onChange={(e) => handleChange('healthNotes', e.target.value)}
                  placeholder="Ej: Alergias, condiciones médicas, tratamientos..."
                  className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                />
              </div>
            </CardContent>
          </Card>

          {/* Behavior Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Comportamiento
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="description">Descripción general</Label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  placeholder="Ej: Cariñoso, juguetón, bueno con niños..."
                  className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="behaviorNotes">Notas de comportamiento</Label>
                <textarea
                  id="behaviorNotes"
                  value={formData.behaviorNotes}
                  onChange={(e) => handleChange('behaviorNotes', e.target.value)}
                  placeholder="Ej: Necesita socialización, no le gustan los gatos, requiere entrenamiento..."
                  className="w-full min-h-[100px] px-3 py-2 border rounded-md"
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(-1)}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Guardar {isDogMode ? 'Perro' : 'Gato'}
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
