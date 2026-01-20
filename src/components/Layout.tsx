import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAnimalType } from '@/contexts/AnimalTypeContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Menu, 
  PawPrint, 
  Dog, 
  Cat, 
  Home, 
  ClipboardList, 
  Pill, 
  Users, 
  Euro, 
  FileText, 
  Settings, 
  LogOut,
  User
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const navigation = [
  { name: 'Inicio', href: '/dashboard', icon: Home },
  { name: 'Perros', href: '/dogs', icon: Dog },
  { name: 'Gatos', href: '/cats', icon: Cat },
  { name: 'Tareas', href: '/tasks', icon: ClipboardList },
  { name: 'Medicación', href: '/medications', icon: Pill },
];

const adminNavigation = [
  { name: 'Personas', href: '/people', icon: Users },
  { name: 'Finanzas', href: '/finances', icon: Euro },
  { name: 'Documentos', href: '/documents', icon: FileText },
  { name: 'Configuración', href: '/settings', icon: Settings },
];

export function Layout({ children }: LayoutProps) {
  const { user, logout, isAdmin } = useAuth();
  const { setAnimalType, isDogMode, isCatMode } = useAnimalType();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-background">
      {/* Sidebar for desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:w-72 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-card border-r px-6">
          <div className="flex h-16 shrink-0 items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary">
                <PawPrint className="h-6 w-6 text-white" />
              </div>
              <span className="font-semibold text-lg">Refugio</span>
            </div>
          </div>

          <nav className="flex flex-1 flex-col">
            <ul role="list" className="flex flex-1 flex-col gap-y-7">
              <li>
                <ul role="list" className="-mx-2 space-y-1">
                  {navigation.map((item) => (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        className={`flex items-center gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 transition-colors ${
                          isActive(item.href)
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>

              {isAdmin && (
                <li>
                  <div className="text-xs font-semibold leading-6 text-muted-foreground uppercase tracking-wider">
                    Administración
                  </div>
                  <ul role="list" className="-mx-2 mt-2 space-y-1">
                    {adminNavigation.map((item) => (
                      <li key={item.name}>
                        <Link
                          to={item.href}
                          className={`flex items-center gap-x-3 rounded-md p-2 text-sm font-semibold leading-6 transition-colors ${
                            isActive(item.href)
                              ? 'bg-primary text-primary-foreground'
                              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                          }`}
                        >
                          <item.icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              )}

              <li className="mt-auto">
                <div className="border-t pt-4">
                  <div className="flex items-center gap-x-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold leading-6">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {isAdmin ? 'Administrador' : 'Voluntario'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={handleLogout}
                      className="h-8 w-8"
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar for mobile */}
        <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b bg-background px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <div className="flex h-full flex-col">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary">
                    <PawPrint className="h-6 w-6 text-white" />
                  </div>
                  <span className="font-semibold text-lg">Refugio</span>
                </div>

                <nav className="flex-1 space-y-6">
                  <div className="space-y-1">
                    {navigation.map((item) => (
                      <Link
                        key={item.name}
                        to={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center gap-x-3 rounded-md p-3 text-sm font-semibold transition-colors ${
                          isActive(item.href)
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                        }`}
                      >
                        <item.icon className="h-5 w-5 shrink-0" />
                        {item.name}
                      </Link>
                    ))}
                  </div>

                  {isAdmin && (
                    <div>
                      <div className="text-xs font-semibold leading-6 text-muted-foreground uppercase tracking-wider mb-2">
                        Administración
                      </div>
                      <div className="space-y-1">
                        {adminNavigation.map((item) => (
                          <Link
                            key={item.name}
                            to={item.href}
                            onClick={() => setMobileMenuOpen(false)}
                            className={`flex items-center gap-x-3 rounded-md p-3 text-sm font-semibold transition-colors ${
                              isActive(item.href)
                                ? 'bg-primary text-primary-foreground'
                                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                            }`}
                          >
                            <item.icon className="h-5 w-5 shrink-0" />
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </nav>

                <div className="border-t pt-4">
                  <div className="flex items-center gap-x-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted">
                      <User className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold">{user?.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {isAdmin ? 'Administrador' : 'Voluntario'}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                    >
                      <LogOut className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {/* Animal Type Toggle for mobile */}
          <div className="flex bg-muted rounded-lg p-1 ml-auto">
            <button
              onClick={() => setAnimalType('dog')}
              className={`flex items-center gap-1 px-3 py-1 rounded text-sm transition-colors ${
                isDogMode ? 'bg-background shadow-sm' : 'hover:bg-muted-foreground/10'
              }`}
            >
              <Dog className="w-4 h-4" />
            </button>
            <button
              onClick={() => setAnimalType('cat')}
              className={`flex items-center gap-1 px-3 py-1 rounded text-sm transition-colors ${
                isCatMode ? 'bg-background shadow-sm' : 'hover:bg-muted-foreground/10'
              }`}
            >
              <Cat className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
