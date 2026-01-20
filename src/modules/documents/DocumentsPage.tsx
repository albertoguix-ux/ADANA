import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  FileText, 
  Plus, 
  AlertTriangle,
  Calendar,
  Upload,
  Download,
  Eye
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getDocuments, createDocument, getAnimals, getPeople } from '@/services/dataService';
import type { DocumentType } from '@/types';
import { toast } from 'sonner';

const typeLabels: Record<DocumentType, string> = {
  'vaccination': 'Cartilla de Vacunación',
  'medical-record': 'Historial Médico',
  'adoption-contract': 'Contrato de Adopción',
  'volunteer-agreement': 'Acuerdo de Voluntariado',
  'insurance': 'Póliza de Seguro',
  'license': 'Licencia',
  'other': 'Otro'
};

export function DocumentsPage() {
  const { user, isAdmin } = useAuth();
  const [filterType, setFilterType] = useState<DocumentType | 'all'>('all');
  const [showAddDocument, setShowAddDocument] = useState(false);
  const [newDocument, setNewDocument] = useState<{
    type: DocumentType;
    title: string;
    description: string;
    issueDate?: string;
    expiryDate?: string;
    animalId?: string;
    personId?: string;
  }>({
    type: 'other',
    title: '',
    description: '',
    issueDate: '',
    expiryDate: '',
    animalId: '',
    personId: '',
  });

  const documents = getDocuments();
  const animals = getAnimals();
  const people = getPeople();

  const filteredDocuments = useMemo(() => {
    return documents.filter(doc => {
      const matchesType = filterType === 'all' || doc.type === filterType;
      return matchesType;
    });
  }, [documents, filterType]);

  const expiringDocuments = useMemo(() => {
    const today = new Date();
    const threshold = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    return documents.filter(doc => 
      doc.isActive && 
      doc.expiryDate && 
      doc.expiryDate <= threshold &&
      doc.expiryDate >= today
    );
  }, [documents]);

  const handleAddDocument = () => {
    if (!newDocument.title) {
      toast.error('Por favor, completa el título del documento');
      return;
    }

    createDocument({
      type: newDocument.type,
      title: newDocument.title,
      description: newDocument.description,
      issueDate: newDocument.issueDate ? new Date(newDocument.issueDate) : undefined,
      expiryDate: newDocument.expiryDate ? new Date(newDocument.expiryDate) : undefined,
      animalId: newDocument.animalId || undefined,
      personId: newDocument.personId || undefined,
      isActive: true,
      createdBy: user!.id,
    });

    toast.success('Documento añadido correctamente');
    setShowAddDocument(false);
    setNewDocument({
      type: 'other',
      title: '',
      description: '',
      issueDate: '',
      expiryDate: '',
      animalId: '',
      personId: '',
    });
  };

  const formatDate = (date?: Date) => {
    if (!date) return 'No especificado';
    return date.toLocaleDateString('es-ES');
  };

  const isExpiringSoon = (expiryDate?: Date) => {
    if (!expiryDate) return false;
    const today = new Date();
    const daysUntilExpiry = Math.ceil((expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 30 && daysUntilExpiry >= 0;
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <FileText className="h-8 w-8 text-indigo-600" />
            <div>
              <h1 className="text-2xl font-bold">Documentos</h1>
              <p className="text-muted-foreground">
                {filteredDocuments.length} de {documents.length} documentos
              </p>
            </div>
          </div>
          
          {isAdmin && (
            <Button onClick={() => setShowAddDocument(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Añadir Documento
            </Button>
          )}
        </div>

        {/* Expiring Documents Alert */}
        {expiringDocuments.length > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <AlertTriangle className="h-5 w-5" />
                Documentos por Vencer ({expiringDocuments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-red-600 mb-4">
                Los siguientes documentos vencerán en los próximos 30 días:
              </p>
              <div className="space-y-2">
                {expiringDocuments.map((doc) => {
                  const animal = animals.find(a => a.id === doc.animalId);
                  const person = people.find(p => p.id === doc.personId);
                  
                  return (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-white rounded-lg border">
                      <div>
                        <p className="font-medium">{doc.title}</p>
                        <p className="text-sm text-muted-foreground">
                          {typeLabels[doc.type]}
                          {animal && ` • ${animal.name}`}
                          {person && ` • ${person.fullName}`}
                        </p>
                      </div>
                      <Badge variant="destructive">
                        Vence: {formatDate(doc.expiryDate)}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <div className="flex gap-4">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as DocumentType | 'all')}
            className="px-3 py-2 border rounded-md text-sm bg-background"
          >
            <option value="all">Todos los tipos</option>
            {Object.entries(typeLabels).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Documents List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Documentos ({filteredDocuments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredDocuments.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se encontraron documentos
              </p>
            ) : (
              <div className="space-y-3">
                {filteredDocuments.map((doc) => {
                  const animal = animals.find(a => a.id === doc.animalId);
                  const person = people.find(p => p.id === doc.personId);
                  
                  return (
                    <div key={doc.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline">{typeLabels[doc.type]}</Badge>
                          <h4 className="font-medium">{doc.title}</h4>
                          {isExpiringSoon(doc.expiryDate) && (
                            <Badge variant="destructive">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Por vencer
                            </Badge>
                          )}
                        </div>
                        
                        {doc.description && (
                          <p className="text-sm text-muted-foreground mb-2">{doc.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          {animal && (
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {animal.name}
                            </span>
                          )}
                          {person && (
                            <span className="flex items-center gap-1">
                              <FileText className="h-3 w-3" />
                              {person.fullName}
                            </span>
                          )}
                          {doc.issueDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Emitido: {formatDate(doc.issueDate)}
                            </span>
                          )}
                          {doc.expiryDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              Vence: {formatDate(doc.expiryDate)}
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toast.info('Función no implementada')}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => toast.info('Función no implementada')}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                        {isAdmin && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => toast.info('Función no implementada')}
                          >
                            <Upload className="h-4 w-4" />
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

      {/* Add Document Modal */}
      {showAddDocument && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Añadir Documento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="docType">Tipo de documento</Label>
                <select
                  id="docType"
                  value={newDocument.type}
                  onChange={(e) => setNewDocument(prev => ({ ...prev, type: e.target.value as DocumentType }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  {Object.entries(typeLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="docTitle">Título *</Label>
                <Input
                  id="docTitle"
                  value={newDocument.title}
                  onChange={(e) => setNewDocument(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Título del documento"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="docDescription">Descripción</Label>
                <Input
                  id="docDescription"
                  value={newDocument.description}
                  onChange={(e) => setNewDocument(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descripción opcional"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="docIssueDate">Fecha de emisión</Label>
                  <Input
                    id="docIssueDate"
                    type="date"
                    value={newDocument.issueDate}
                    onChange={(e) => setNewDocument(prev => ({ ...prev, issueDate: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="docExpiryDate">Fecha de vencimiento</Label>
                  <Input
                    id="docExpiryDate"
                    type="date"
                    value={newDocument.expiryDate}
                    onChange={(e) => setNewDocument(prev => ({ ...prev, expiryDate: e.target.value }))}
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="docAnimal">Animal relacionado</Label>
                <select
                  id="docAnimal"
                  value={newDocument.animalId}
                  onChange={(e) => setNewDocument(prev => ({ ...prev, animalId: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="">Ninguno</option>
                  {animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>{animal.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="docPerson">Persona relacionada</Label>
                <select
                  id="docPerson"
                  value={newDocument.personId}
                  onChange={(e) => setNewDocument(prev => ({ ...prev, personId: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="">Ninguna</option>
                  {people.map((person) => (
                    <option key={person.id} value={person.id}>{person.fullName}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddDocument(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddDocument}>
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Documento
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
