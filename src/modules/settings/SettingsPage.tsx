import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Settings as SettingsIcon, 
  Save, 
  Loader2,
  Clock,
  Building,
  Mail,
  Shield
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getShelterSettings, updateShelterSettings } from '@/services/dataService';
import { toast } from 'sonner';

export function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const settings = getShelterSettings();
  
  const [formData, setFormData] = useState({
    shelterName: settings.shelterName,
    address: settings.address,
    phone: settings.phone,
    email: settings.email,
    website: settings.website || '',
    taxId: settings.taxId || '',
    bankAccount: settings.bankAccount || '',
    morningShiftStart: settings.morningShiftStart,
    morningShiftEnd: settings.morningShiftEnd,
    afternoonShiftStart: settings.afternoonShiftStart,
    afternoonShiftEnd: settings.afternoonShiftEnd,
    maxDogCapacity: settings.maxDogCapacity.toString(),
    maxCatCapacity: settings.maxCatCapacity.toString(),
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    
    try {
      updateShelterSettings({
        shelterName: formData.shelterName,
        address: formData.address,
        phone: formData.phone,
        email: formData.email,
        website: formData.website || undefined,
        taxId: formData.taxId || undefined,
        bankAccount: formData.bankAccount || undefined,
        morningShiftStart: formData.morningShiftStart,
        morningShiftEnd: formData.morningShiftEnd,
        afternoonShiftStart: formData.afternoonShiftStart,
        afternoonShiftEnd: formData.afternoonShiftEnd,
        maxDogCapacity: parseInt(formData.maxDogCapacity) || 50,
        maxCatCapacity: parseInt(formData.maxCatCapacity) || 40,
      });

      toast.success('Configuración guardada correctamente');
    } catch (error) {
      toast.error('Error al guardar la configuración');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout>
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3">
          <SettingsIcon className="h-8 w-8 text-gray-600" />
          <div>
            <h1 className="text-2xl font-bold">Configuración del Refugio</h1>
            <p className="text-muted-foreground">
              Gestiona la configuración general del refugio
            </p>
          </div>
        </div>

        {/* Organization Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Información de la Organización
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="shelterName">Nombre del Refugio *</Label>
                <Input
                  id="shelterName"
                  value={formData.shelterName}
                  onChange={(e) => handleChange('shelterName', e.target.value)}
                  placeholder="Nombre del refugio"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="taxId">NIF/CIF</Label>
                <Input
                  id="taxId"
                  value={formData.taxId}
                  onChange={(e) => handleChange('taxId', e.target.value)}
                  placeholder="G12345678"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="address">Dirección</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder="Calle, ciudad, código postal"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="bankAccount">Cuenta Bancaria</Label>
                <Input
                  id="bankAccount"
                  value={formData.bankAccount}
                  onChange={(e) => handleChange('bankAccount', e.target.value)}
                  placeholder="ES12 3456 7890 1234 5678 9012"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Contact Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Información de Contacto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="+34 912 345 678"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="info@refugio.com"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="website">Sitio Web</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleChange('website', e.target.value)}
                  placeholder="https://refugio.com"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shift Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Configuración de Turnos
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Morning Shift */}
              <div className="space-y-4 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Turno de Mañana
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="morningStart">Hora de inicio</Label>
                    <Input
                      id="morningStart"
                      type="time"
                      value={formData.morningShiftStart}
                      onChange={(e) => handleChange('morningShiftStart', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="morningEnd">Hora de fin</Label>
                    <Input
                      id="morningEnd"
                      type="time"
                      value={formData.morningShiftEnd}
                      onChange={(e) => handleChange('morningShiftEnd', e.target.value)}
                    />
                  </div>
                </div>
              </div>
              
              {/* Afternoon Shift */}
              <div className="space-y-4 p-4 bg-muted rounded-lg">
                <h3 className="font-semibold flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Turno de Tarde
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="afternoonStart">Hora de inicio</Label>
                    <Input
                      id="afternoonStart"
                      type="time"
                      value={formData.afternoonShiftStart}
                      onChange={(e) => handleChange('afternoonShiftStart', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="afternoonEnd">Hora de fin</Label>
                    <Input
                      id="afternoonEnd"
                      type="time"
                      value={formData.afternoonShiftEnd}
                      onChange={(e) => handleChange('afternoonShiftEnd', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Capacity Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Capacidad del Refugio
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="maxDogs">Capacidad máxima de perros</Label>
                <Input
                  id="maxDogs"
                  type="number"
                  value={formData.maxDogCapacity}
                  onChange={(e) => handleChange('maxDogCapacity', e.target.value)}
                  placeholder="50"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="maxCats">Capacidad máxima de gatos</Label>
                <Input
                  id="maxCats"
                  type="number"
                  value={formData.maxCatCapacity}
                  onChange={(e) => handleChange('maxCatCapacity', e.target.value)}
                  placeholder="40"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Guardando...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Guardar Cambios
              </>
            )}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
