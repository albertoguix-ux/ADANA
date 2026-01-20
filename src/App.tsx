import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { AnimalTypeProvider } from '@/contexts/AnimalTypeContext';
import { Toaster } from '@/components/ui/sonner';

// Pages
import { LoginPage } from '@/modules/auth/LoginPage';
import { DashboardPage } from '@/modules/dashboard/DashboardPage';
import { DogListPage } from '@/modules/animals/DogListPage';
import { CatListPage } from '@/modules/animals/CatListPage';
import { AnimalProfilePage } from '@/modules/animals/AnimalProfilePage';
import { AddAnimalPage } from '@/modules/animals/AddAnimalPage';
import { TaskBoardPage } from '@/modules/tasks/TaskBoardPage';
import { MedicationBoardPage } from '@/modules/medications/MedicationBoardPage';
import { PeoplePage } from '@/modules/people/PeoplePage';
import { FinancesPage } from '@/modules/finances/FinancesPage';
import { DocumentsPage } from '@/modules/documents/DocumentsPage';
import { SettingsPage } from '@/modules/settings/SettingsPage';

// Protected Route Component
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
}

// Admin Route Component
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isAdmin } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated } = useAuth();
  
  return (
    <Routes>
      {/* Public route */}
      <Route 
        path="/login" 
        element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} 
      />
      
      {/* Protected routes */}
      <Route path="/" element={<ProtectedRoute><Navigate to="/dashboard" replace /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      
      {/* Animal routes */}
      <Route path="/dogs" element={<ProtectedRoute><DogListPage /></ProtectedRoute>} />
      <Route path="/cats" element={<ProtectedRoute><CatListPage /></ProtectedRoute>} />
      <Route path="/animals/:id" element={<ProtectedRoute><AnimalProfilePage /></ProtectedRoute>} />
      <Route path="/animals/add" element={<AdminRoute><AddAnimalPage /></AdminRoute>} />
      
      {/* Task routes */}
      <Route path="/tasks" element={<ProtectedRoute><TaskBoardPage /></ProtectedRoute>} />
      
      {/* Medication routes */}
      <Route path="/medications" element={<ProtectedRoute><MedicationBoardPage /></ProtectedRoute>} />
      
      {/* People routes */}
      <Route path="/people" element={<AdminRoute><PeoplePage /></AdminRoute>} />
      
      {/* Finance routes */}
      <Route path="/finances" element={<AdminRoute><FinancesPage /></AdminRoute>} />
      
      {/* Document routes */}
      <Route path="/documents" element={<AdminRoute><DocumentsPage /></AdminRoute>} />
      
      {/* Settings routes */}
      <Route path="/settings" element={<AdminRoute><SettingsPage /></AdminRoute>} />
      
      {/* 404 */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <AnimalTypeProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster position="top-right" />
        </BrowserRouter>
      </AnimalTypeProvider>
    </AuthProvider>
  );
}

export default App;
