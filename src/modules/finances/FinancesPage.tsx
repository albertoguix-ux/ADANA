import { useState, useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Euro, 
  Plus, 
  TrendingUp, 
  TrendingDown,
  FileText,
  X
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getFinances, createFinanceRecord, getAnimals, getPeople } from '@/services/dataService';
import type { TransactionType, IncomeCategory, ExpenseCategory } from '@/types';
import { toast } from 'sonner';

const incomeLabels: Record<IncomeCategory, string> = {
  'donation': 'Donación',
  'adoption-fee': 'Cuota de Adopción',
  'fundraising': 'Recaudación de Fondos',
  'grant': 'Subvención',
  'membership': 'Membresía',
  'other-income': 'Otros Ingresos'
};

const expenseLabels: Record<ExpenseCategory, string> = {
  'food': 'Alimentación',
  'veterinary': 'Veterinario',
  'medications': 'Medicamentos',
  'supplies': 'Suministros',
  'utilities': 'Servicios',
  'maintenance': 'Mantenimiento',
  'staff': 'Personal',
  'insurance': 'Seguros',
  'transport': 'Transporte',
  'other-expense': 'Otros Gastos'
};

export function FinancesPage() {
  const { user, isAdmin } = useAuth();
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showAddRecord, setShowAddRecord] = useState(false);
  const [newRecord, setNewRecord] = useState<{
    type: TransactionType;
    category: string;
    amount: string;
    description: string;
    date: string;
    personId?: string;
    animalId?: string;
    isRecurring: boolean;
  }>({
    type: 'income',
    category: 'donation',
    amount: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    personId: '',
    animalId: '',
    isRecurring: false,
  });

  const finances = getFinances();
  const animals = getAnimals();
  const people = getPeople();

  const filteredFinances = useMemo(() => {
    return finances.filter(record => {
      const matchesType = filterType === 'all' || record.type === filterType;
      const matchesCategory = filterCategory === 'all' || record.category === filterCategory;
      return matchesType && matchesCategory;
    });
  }, [finances, filterType, filterCategory]);

  const totalIncome = useMemo(() => {
    return finances
      .filter(r => r.type === 'income')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [finances]);

  const totalExpenses = useMemo(() => {
    return finances
      .filter(r => r.type === 'expense')
      .reduce((sum, r) => sum + r.amount, 0);
  }, [finances]);

  const balance = totalIncome - totalExpenses;

  const handleAddRecord = () => {
    if (!newRecord.amount || !newRecord.description) {
      toast.error('Por favor, completa todos los campos obligatorios');
      return;
    }

    createFinanceRecord({
      type: newRecord.type,
      category: newRecord.category as IncomeCategory | ExpenseCategory,
      amount: parseFloat(newRecord.amount),
      description: newRecord.description,
      date: new Date(newRecord.date),
      personId: newRecord.personId || undefined,
      animalId: newRecord.animalId || undefined,
      isRecurring: newRecord.isRecurring,
      createdBy: user!.id,
    });

    toast.success('Registro añadido correctamente');
    setShowAddRecord(false);
    setNewRecord({
      type: 'income',
      category: 'donation',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      personId: '',
      animalId: '',
      isRecurring: false,
    });
  };

  const clearFilters = () => {
    setFilterType('all');
    setFilterCategory('all');
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <Euro className="h-8 w-8 text-green-600" />
            <div>
              <h1 className="text-2xl font-bold">Finanzas</h1>
              <p className="text-muted-foreground">
                {filteredFinances.length} de {finances.length} transacciones
              </p>
            </div>
          </div>
          
          {isAdmin && (
            <Button onClick={() => setShowAddRecord(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Registro
            </Button>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Ingresos</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">€{totalIncome.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Gastos</CardTitle>
              <TrendingDown className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">€{totalExpenses.toFixed(2)}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Balance</CardTitle>
              <Euro className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                €{balance.toFixed(2)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')}
              className="px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="all">Todos los tipos</option>
              <option value="income">Ingresos</option>
              <option value="expense">Gastos</option>
            </select>
            
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-2 border rounded-md text-sm bg-background"
            >
              <option value="all">Todas las categorías</option>
              {filterType === 'income' || filterType === 'all' ? (
                <>
                  <option value="donation">Donación</option>
                  <option value="adoption-fee">Cuota de Adopción</option>
                  <option value="fundraising">Recaudación de Fondos</option>
                  <option value="grant">Subvención</option>
                  <option value="membership">Membresía</option>
                  <option value="other-income">Otros Ingresos</option>
                </>
              ) : null}
              {filterType === 'expense' || filterType === 'all' ? (
                <>
                  <option value="food">Alimentación</option>
                  <option value="veterinary">Veterinario</option>
                  <option value="medications">Medicamentos</option>
                  <option value="supplies">Suministros</option>
                  <option value="utilities">Servicios</option>
                  <option value="maintenance">Mantenimiento</option>
                  <option value="staff">Personal</option>
                  <option value="insurance">Seguros</option>
                  <option value="transport">Transporte</option>
                  <option value="other-expense">Otros Gastos</option>
                </>
              ) : null}
            </select>
            
            {(filterType !== 'all' || filterCategory !== 'all') && (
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

        {/* Transactions List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Transacciones ({filteredFinances.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredFinances.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">
                No se encontraron transacciones
              </p>
            ) : (
              <div className="space-y-3">
                {filteredFinances.map((record) => {
                  const animal = animals.find(a => a.id === record.animalId);
                  const person = people.find(p => p.id === record.personId);
                  
                  return (
                    <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <Badge 
                            className={record.type === 'income' ? 'bg-green-500' : 'bg-red-500'}
                          >
                            {record.type === 'income' ? 'Ingreso' : 'Gasto'}
                          </Badge>
                          <span className="font-medium">{record.description}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {record.type === 'income' 
                            ? incomeLabels[record.category as keyof typeof incomeLabels]
                            : expenseLabels[record.category as keyof typeof expenseLabels]
                          }
                          {animal && ` • ${animal.name}`}
                          {person && ` • ${person.fullName}`}
                          {record.isRecurring && ' • Recurrente'}
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className={`text-lg font-semibold ${
                          record.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {record.type === 'income' ? '+' : '-'}€{record.amount.toFixed(2)}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {record.date.toLocaleDateString('es-ES')}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Record Modal */}
      {showAddRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Nuevo Registro Financiero</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <button
                  onClick={() => setNewRecord(prev => ({ ...prev, type: 'income' }))}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    newRecord.type === 'income'
                      ? 'bg-green-500 text-white'
                      : 'bg-muted hover:bg-muted-foreground/10'
                  }`}
                >
                  <TrendingUp className="h-4 w-4 inline mr-1" />
                  Ingreso
                </button>
                <button
                  onClick={() => setNewRecord(prev => ({ ...prev, type: 'expense' }))}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    newRecord.type === 'expense'
                      ? 'bg-red-500 text-white'
                      : 'bg-muted hover:bg-muted-foreground/10'
                  }`}
                >
                  <TrendingDown className="h-4 w-4 inline mr-1" />
                  Gasto
                </button>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recordAmount">Cantidad *</Label>
                <Input
                  id="recordAmount"
                  type="number"
                  step="0.01"
                  value={newRecord.amount}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, amount: e.target.value }))}
                  placeholder="0.00"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recordCategory">Categoría *</Label>
                <select
                  id="recordCategory"
                  value={newRecord.category}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  {newRecord.type === 'income' ? (
                    <>
                      <option value="donation">Donación</option>
                      <option value="adoption-fee">Cuota de Adopción</option>
                      <option value="fundraising">Recaudación de Fondos</option>
                      <option value="grant">Subvención</option>
                      <option value="membership">Membresía</option>
                      <option value="other-income">Otros Ingresos</option>
                    </>
                  ) : (
                    <>
                      <option value="food">Alimentación</option>
                      <option value="veterinary">Veterinario</option>
                      <option value="medications">Medicamentos</option>
                      <option value="supplies">Suministros</option>
                      <option value="utilities">Servicios</option>
                      <option value="maintenance">Mantenimiento</option>
                      <option value="staff">Personal</option>
                      <option value="insurance">Seguros</option>
                      <option value="transport">Transporte</option>
                      <option value="other-expense">Otros Gastos</option>
                    </>
                  )}
                </select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recordDescription">Descripción *</Label>
                <Input
                  id="recordDescription"
                  value={newRecord.description}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descripción del registro"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="recordDate">Fecha</Label>
                  <Input
                    id="recordDate"
                    type="date"
                    value={newRecord.date}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, date: e.target.value }))}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="recordPerson">Persona relacionada</Label>
                  <select
                    id="recordPerson"
                    value={newRecord.personId}
                    onChange={(e) => setNewRecord(prev => ({ ...prev, personId: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="">Ninguna</option>
                    {people.map((person) => (
                      <option key={person.id} value={person.id}>{person.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="recordAnimal">Animal relacionado</Label>
                <select
                  id="recordAnimal"
                  value={newRecord.animalId}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, animalId: e.target.value }))}
                  className="w-full px-3 py-2 border rounded-md bg-background"
                >
                  <option value="">Ninguno</option>
                  {animals.map((animal) => (
                    <option key={animal.id} value={animal.id}>{animal.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="recordRecurring"
                  checked={newRecord.isRecurring}
                  onChange={(e) => setNewRecord(prev => ({ ...prev, isRecurring: e.target.checked }))}
                  className="h-4 w-4"
                />
                <Label htmlFor="recordRecurring" className="font-normal">
                  Recurrente
                </Label>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddRecord(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddRecord}>
                  <Plus className="h-4 w-4 mr-2" />
                  Añadir Registro
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}
