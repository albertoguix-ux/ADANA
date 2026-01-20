import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ClipboardList, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  X
} from 'lucide-react';
import { Layout } from '@/components/Layout';
import { getTasks, updateTask, createTask, getPeople } from '@/services/dataService';
import type { Task, TaskStatus, TaskCategory, TaskPriority, Shift } from '@/types';
import { toast } from 'sonner';

const priorityLabels: Record<TaskPriority, string> = {
  'low': 'Baja',
  'medium': 'Media',
  'high': 'Alta',
  'urgent': 'Urgente'
};

const priorityColors: Record<TaskPriority, string> = {
  'low': 'bg-gray-500',
  'medium': 'bg-yellow-500',
  'high': 'bg-orange-500',
  'urgent': 'bg-red-500'
};

const categoryLabels: Record<TaskCategory, string> = {
  'feeding': 'Alimentación',
  'cleaning': 'Limpieza',
  'walking': 'Paseo',
  'socialization': 'Socialización',
  'grooming': 'Aseo',
  'vet-appointment': 'Veterinario',
  'admin': 'Administración'
};

export function TaskBoardPage() {
  const { user, isAdmin } = useAuth();
  const [activeShift, setActiveShift] = useState<Shift>('morning');
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState<Partial<Task>>({
    title: '',
    description: '',
    category: 'feeding',
    priority: 'medium',
    status: 'pending',
    animalId: '',
    assignedToId: user?.id || '',
    shift: 'morning',
    dueDate: new Date(),
  });

  const tasks = getTasks(activeShift);
  const people = getPeople().filter(p => p.type === 'volunteer');

  const pendingTasks = tasks.filter(t => t.status === 'pending');
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress');
  const completedTasks = tasks.filter(t => t.status === 'completed');

  const handleAddTask = () => {
    if (!newTask.title || !newTask.animalId) {
      toast.error('Por favor, completa todos los campos obligatorios');
      return;
    }

    createTask({
      title: newTask.title,
      description: newTask.description || '',
      category: newTask.category as TaskCategory,
      priority: newTask.priority as TaskPriority,
      status: newTask.status as TaskStatus,
      animalId: newTask.animalId,
      assignedToId: newTask.assignedToId || user!.id,
      shift: newTask.shift as Shift,
      dueDate: newTask.dueDate || new Date(),
      createdBy: user!.id,
    });

    toast.success('Tarea creada correctamente');
    setShowAddTask(false);
    setNewTask({
      title: '',
      description: '',
      category: 'feeding',
      priority: 'medium',
      status: 'pending',
      animalId: '',
      assignedToId: user?.id || '',
      shift: 'morning',
      dueDate: new Date(),
    });
  };

  const handleUpdateTask = (taskId: string, updates: Partial<Task>) => {
    updateTask(taskId, updates);
    toast.success('Tarea actualizada');
  };

  return (
    <Layout>
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <ClipboardList className="h-8 w-8 text-purple-600" />
            <div>
              <h1 className="text-2xl font-bold">Tablero de Tareas</h1>
              <p className="text-muted-foreground">
                {tasks.length} tareas para el turno de {activeShift === 'morning' ? 'mañana' : 'tarde'}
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
              <Button onClick={() => setShowAddTask(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Nueva Tarea
              </Button>
            )}
          </div>
        </div>

        {/* Task Columns */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Pending Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Pendientes
                </span>
                <Badge>{pendingTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay tareas pendientes
                </p>
              ) : (
                pendingTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={handleUpdateTask}
                    people={people}
                    isAdmin={isAdmin}
                  />
                ))
              )}
            </CardContent>
          </Card>

          {/* In Progress Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-blue-500" />
                  En Progreso
                </span>
                <Badge>{inProgressTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {inProgressTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay tareas en progreso
                </p>
              ) : (
                inProgressTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={handleUpdateTask}
                    people={people}
                    isAdmin={isAdmin}
                  />
                ))
              )}
            </CardContent>
          </Card>

          {/* Completed Tasks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-green-500" />
                  Completadas
                </span>
                <Badge>{completedTasks.length}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {completedTasks.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No hay tareas completadas
                </p>
              ) : (
                completedTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onUpdate={handleUpdateTask}
                    people={people}
                    isAdmin={isAdmin}
                  />
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Add Task Modal */}
      {showAddTask && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Nueva Tarea</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="taskTitle">Título *</Label>
                <Input
                  id="taskTitle"
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Título de la tarea"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="taskDescription">Descripción</Label>
                <textarea
                  id="taskDescription"
                  value={newTask.description}
                  onChange={(e) => setNewTask(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descripción de la tarea"
                  className="w-full min-h-[80px] px-3 py-2 border rounded-md"
                />
              </div>
              
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="taskCategory">Categoría</Label>
                  <select
                    id="taskCategory"
                    value={newTask.category}
                    onChange={(e) => setNewTask(prev => ({ ...prev, category: e.target.value as TaskCategory }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    {Object.entries(categoryLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="taskPriority">Prioridad</Label>
                  <select
                    id="taskPriority"
                    value={newTask.priority}
                    onChange={(e) => setNewTask(prev => ({ ...prev, priority: e.target.value as TaskPriority }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    {Object.entries(priorityLabels).map(([value, label]) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="taskShift">Turno</Label>
                  <select
                    id="taskShift"
                    value={newTask.shift}
                    onChange={(e) => setNewTask(prev => ({ ...prev, shift: e.target.value as Shift }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    <option value="morning">Mañana</option>
                    <option value="afternoon">Tarde</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="taskAssigned">Asignado a</Label>
                  <select
                    id="taskAssigned"
                    value={newTask.assignedToId}
                    onChange={(e) => setNewTask(prev => ({ ...prev, assignedToId: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-background"
                  >
                    {people.map((person) => (
                      <option key={person.id} value={person.id}>{person.fullName}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => setShowAddTask(false)}
                >
                  Cancelar
                </Button>
                <Button onClick={handleAddTask}>
                  Crear Tarea
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </Layout>
  );
}

interface TaskCardProps {
  task: Task;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  people: any[];
  isAdmin: boolean;
}

function TaskCard({ task, onUpdate, people, isAdmin }: TaskCardProps) {
  const assignedPerson = people.find(p => p.id === task.assignedToId);
  
  return (
    <div className="p-3 border rounded-lg hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-sm">{task.title}</h4>
        <Badge className={`${priorityColors[task.priority]} text-white text-xs`}>
          {priorityLabels[task.priority]}
        </Badge>
      </div>
      
      <p className="text-xs text-muted-foreground mb-2">{task.description}</p>
      
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">
          {categoryLabels[task.category]} • Vence: {task.dueDate.toLocaleDateString('es-ES')}
        </span>
        {assignedPerson && (
          <Badge variant="outline">{assignedPerson.fullName.split(' ')[0]}</Badge>
        )}
      </div>
      
      {task.status !== 'completed' && task.status !== 'cancelled' && (
        <div className="mt-3 flex gap-2">
          {task.status === 'pending' && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdate(task.id, { status: 'in-progress' })}
            >
              <Clock className="h-3 w-3 mr-1" />
              Empezar
            </Button>
          )}
          
          {task.status === 'in-progress' && (
            <Button
              size="sm"
              onClick={() => onUpdate(task.id, { status: 'completed', completedAt: new Date() })}
            >
              <CheckCircle2 className="h-3 w-3 mr-1" />
              Completar
            </Button>
          )}
          
          {isAdmin && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => onUpdate(task.id, { status: 'cancelled' })}
            >
              <X className="h-3 w-3 mr-1" />
              Cancelar
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
