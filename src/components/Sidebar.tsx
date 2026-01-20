import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAnimalType } from '@/contexts/AnimalTypeContext';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Dog, 
  Cat, 
  ClipboardList, 
  Pill, 
  Users, 
  Euro, 
  FileText, 
  Settings,
  PawPrint
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navigationItems = [
  { name: 'Inicio', href: '/dashboard', icon: Home, roles: ['admin', 'volunteer'] },
  { name: 'Perros', href: '/dogs', icon: Dog, roles: ['admin', 'volunteer'] },
  { name: 'Gatos', href: '/cats', icon: Cat, roles: ['admin', 'volunteer'] },
  { name: 'Tareas', href: '/tasks', icon: ClipboardList, roles: ['admin', 'volunteer'] },
  { name: 'Medicación', href: '/medications', icon: Pill, roles: ['admin', 'volunteer'] },
  { name: 'Personas', href: '/people', icon: Users, roles: ['admin'] },
  { name: 'Finanzas', href: '/finances', icon: Euro, roles: ['admin'] },
  { name: 'Documentos', href: '/documents', icon: FileText, roles: ['admin', 'volunteer'] },
  { name: 'Configuración', href: '/settings', icon: Settings, roles: ['admin'] },
];

export function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { animalType, setAnimalType } = useAnimalType();

  const filteredNavigation = navigationItems.filter(item => 
    user && item.roles.includes(user.role)
  );

  return (
    <div className="w-64 bg-card border-r flex flex-col">
      {/* Logo y nombre */}
      <div className="p-6 border-b">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-primary rounded-lg">
            <PawPrint className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Sistema de Gestión</h2>
            <p className="text-xs text-muted-foreground">Refugio Animal</p>
          </div>
        </div>
      </div>

      {/* Switch Perros/Gatos - Solo en páginas relevantes */}
      <div className="p-4 border-b">
        <p className="text-sm font-medium text-muted-foreground mb-3">Filtrar por tipo</p>
        <div className="flex gap-2">
          <Button
            variant={animalType === 'dog' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setAnimalType('dog')}
          >
            <Dog className="h-4 w-4 mr-2" />
            Perros
          </Button>
          <Button
            variant={animalType === 'cat' ? 'default' : 'outline'}
            className="flex-1"
            onClick={() => setAnimalType('cat')}
          >
            <Cat className="h-4 w-4 mr-2" />
            Gatos
          </Button>
        </div>
      </div>

      {/* Navegación */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {filteredNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.href;

            return (
              <li key={item.name}>
                <button
                  onClick={() => navigate(item.href)}
                  className={cn(
                    'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.name}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Información adicional */}
      <div className="p-4 border-t">
        <p className="text-xs text-muted-foreground">
          © 2024 Refugio San Francisco
        </p>
      </div>
    </div>
  );
}
