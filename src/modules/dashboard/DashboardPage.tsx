import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAnimalType } from '@/contexts/AnimalTypeContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  PawPrint, 
  Dog, 
  Cat, 
  ClipboardList, 
  Pill, 
  Euro, 
  FileText,
  ArrowRight,
  Users,
  TrendingUp,
  TrendingDown,
  Clock,
  Calendar
} from 'lucide-react';
import type { DashboardStats } from '@/types';
import { getAnimals, getTasks, getMedications, getFinances, getDocuments } from '@/services/dataService';
import { Layout } from '@/components/Layout';

export function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { setAnimalType, isDogMode, isCatMode } = useAnimalType();
  const [stats, setStats] = useState<DashboardStats>({
    totalDogs: 0,
    totalCats: 0,
    availableDogs: 0,
    availableCats: 0,
    pendingTasks: 0,
    activeMedications: 0,
    monthlyIncome: 0,
    monthlyExpenses: 0,
    expiringDocuments: 0,
  });

  useEffect(() => {
    // Calculate stats
    const dogs = getAnimals('dog');
    const cats = getAnimals('cat');
    const tasks = getTasks();
    const medications = getMedications();
    const finances = getFinances();
    const documents = getDocuments();

    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const monthlyIncome = finances
      .filter(f => 
        f.type === 'income' &&
        f.date.getMonth() === currentMonth &&
        f.date.getFullYear() === currentYear
      )
      .reduce((sum, f) => sum + f.amount, 0);

    const monthlyExpenses = finances
      .filter(f => 
        f.type === 'expense' &&
        f.date.getMonth() === currentMonth &&
        f.date.getFullYear() === currentYear
      )
      .reduce((sum, f) => sum + f.amount, 0);

    const expiringDocs = documents.filter(doc => {
      if (!doc.expiryDate) return false;
      const daysUntilExpiry = Math.ceil((doc.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return daysUntilExpiry <= 30 && daysUntilExpiry >= 0;
    }).length;

    setStats({
      totalDogs: dogs.length,
      totalCats: cats.length,
      availableDogs: dogs.filter(d => d.status === 'available').length,
      availableCats: cats.filter(c => c.status === 'available').length,
      pendingTasks: tasks.filter(t => t.status === 'pending' || t.status === 'in-progress').length,
      activeMedications: medications.length,
      monthlyIncome,
      monthlyExpenses,
      expiringDocuments: expiringDocs,
    });
  }, []);

  const quickActions = [
    { 
      title: 'Ver Perros', 
      href: '/dogs', 
      icon: Dog, 
      color: 'bg-blue-500',
      count: stats.totalDogs,
      active: isDogMode
    },
    { 
      title: 'Ver Gatos', 
      href: '/cats', 
      icon: Cat, 
      color: 'bg-orange-500',
      count: stats.totalCats,
      active: isCatMode
    },
    { 
      title: 'Tareas Pendientes', 
      href: '/tasks', 
      icon: ClipboardList, 
      color: 'bg-purple-500',
      count: stats.pendingTasks
    },
    { 
      title: 'Medicación', 
      href: '/medications', 
      icon: Pill, 
      color: 'bg-green-500',
      count: stats.activeMedications
    },
  ];

  const adminActions = [
    { title: 'Personas', href: '/people', icon: Users },
    { title: 'Finanzas', href: '/finances', icon: Euro },
    { title: 'Documentos', href: '/documents', icon: FileText },
    { title: 'Configuración', href: '/settings', icon: Calendar },
  ];

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">¡Bienvenido, {user?.name}!</h1>
            <p className="text-muted-foreground mt-1">
              {isAdmin ? 'Administrador' : 'Voluntario'} • Último acceso: {new Date().toLocaleDateString('es-ES')}
            </p>
          </div>
          
          {/* Animal Type Toggle */}
          <div className="flex bg-muted rounded-lg p-1">
            <button
              onClick={() => setAnimalType('dog')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                isDogMode ? 'bg-background shadow-sm' : 'hover:bg-muted-foreground/10'
              }`}
            >
              <Dog className="w-4 h-4" />
              Perros
            </button>
            <button
              onClick={() => setAnimalType('cat')}
              className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                isCatMode ? 'bg-background shadow-sm' : 'hover:bg-muted-foreground/10'
              }`}
            >
              <Cat className="w-4 h-4" />
              Gatos
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Available Animals Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {isDogMode ? 'Perros Disponibles' : isCatMode ? 'Gatos Disponibles' : 'Animales Disponibles'}
              </CardTitle>
              <PawPrint className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {isDogMode ? stats.availableDogs : isCatMode ? stats.availableCats : stats.availableDogs + stats.availableCats}
              </div>
              <p className="text-xs text-muted-foreground">
                de {isDogMode ? stats.totalDogs : isCatMode ? stats.totalCats : stats.totalDogs + stats.totalCats} totales
              </p>
            </CardContent>
          </Card>

          {/* Pending Tasks Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Tareas Pendientes</CardTitle>
              <ClipboardList className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingTasks}</div>
              <p className="text-xs text-muted-foreground">Requieren atención</p>
            </CardContent>
          </Card>

          {/* Active Medications Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Medicación Activa</CardTitle>
              <Pill className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.activeMedications}</div>
              <p className="text-xs text-muted-foreground">Tratamientos en curso</p>
            </CardContent>
          </Card>

          {/* Expiring Documents Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Documentos por Vencer</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.expiringDocuments}</div>
              <p className="text-xs text-muted-foreground">En los próximos 30 días</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link key={action.href} to={action.href}>
              <Card className={`hover:shadow-lg transition-shadow cursor-pointer ${action.active ? 'ring-2 ring-primary' : ''}`}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg ${action.color}`}>
                      <action.icon className="h-6 w-6 text-white" />
                    </div>
                    <Badge variant="secondary">{action.count}</Badge>
                  </div>
                  <div className="mt-4">
                    <h3 className="font-semibold text-lg">{action.title}</h3>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {/* Admin Section */}
        {isAdmin && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Administración</h2>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {adminActions.map((action) => (
                <Link key={action.href} to={action.href}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardContent className="p-6">
                      <div className="flex items-center gap-4">
                        <div className="p-3 rounded-lg bg-muted">
                          <action.icon className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{action.title}</h3>
                        </div>
                        <ArrowRight className="h-4 w-4 ml-auto text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Resumen Financiero - {new Date().toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-4 p-4 bg-green-50 rounded-lg">
                    <TrendingUp className="h-8 w-8 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Ingresos</p>
                      <p className="text-2xl font-bold text-green-600">€{stats.monthlyIncome.toFixed(2)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-red-50 rounded-lg">
                    <TrendingDown className="h-8 w-8 text-red-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Gastos</p>
                      <p className="text-2xl font-bold text-red-600">€{stats.monthlyExpenses.toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Today's Schedule */}
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Turno de Mañana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Tareas programadas</span>
                  <Badge>{getTasks('morning').filter(t => t.status === 'pending').length}</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Medicación pendiente</span>
                  <Badge variant="outline">{getMedications('morning').length}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Turno de Tarde
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Tareas programadas</span>
                  <Badge>{getTasks('afternoon').filter(t => t.status === 'pending').length}</Badge>
                </div>
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <span className="text-sm">Medicación pendiente</span>
                  <Badge variant="outline">{getMedications('afternoon').length}</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
