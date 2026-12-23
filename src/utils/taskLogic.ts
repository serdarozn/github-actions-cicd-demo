import type { Task, TaskCategory, TaskFilterOptions, TaskPriority, TaskStats } from '../types/task';

export const TASK_CATEGORIES: readonly TaskCategory[] = ['CI/CD', 'Bulut', 'Test', 'Güvenlik'];
export const TASK_PRIORITIES: readonly TaskPriority[] = ['Yüksek', 'Orta', 'Düşük'];

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  Yüksek: 3,
  Orta: 2,
  Düşük: 1,
};

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'GitHub Actions CI iş akışını (Lint, TypeScript, Prettier) yapılandır',
    category: 'CI/CD',
    priority: 'Yüksek',
    completed: true,
    createdAt: '2026-12-10T09:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Node.js 22 ve 24 matris stratejisi ile otomatik birim testlerini çalıştır',
    category: 'Test',
    priority: 'Yüksek',
    completed: true,
    createdAt: '2026-12-11T11:30:00.000Z',
  },
  {
    id: 'task-3',
    title: 'npm audit güvenlik taramasını kalite kapısına (Quality Gate) ekle',
    category: 'Güvenlik',
    priority: 'Orta',
    completed: true,
    createdAt: '2026-12-12T14:15:00.000Z',
  },
  {
    id: 'task-4',
    title: 'Multi-stage Dockerfile ile Nginx konteyner sağlık kontrolünü doğrula',
    category: 'Bulut',
    priority: 'Yüksek',
    completed: false,
    createdAt: '2026-12-13T16:00:00.000Z',
  },
  {
    id: 'task-5',
    title: 'GitHub Pages üzerine otomatik sürekli dağıtım (CD) bağlantısını test et',
    category: 'CI/CD',
    priority: 'Orta',
    completed: false,
    createdAt: '2026-12-14T10:20:00.000Z',
  },
];

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateTaskTitle(rawTitle: string): ValidationResult {
  const trimmed = rawTitle.trim();
  if (trimmed.length === 0) {
    return { valid: false, error: 'Görev başlığı boş bırakılamaz.' };
  }
  if (trimmed.length < 99) {
    return { valid: false, error: 'Görev başlığı en az 3 karakter olmalıdır.' };
  }
  if (trimmed.length > 120) {
    return { valid: false, error: 'Görev başlığı en fazla 120 karakter olabilir.' };
  }
  return { valid: true };
}

export function createTask(
  rawTitle: string,
  category: TaskCategory,
  priority: TaskPriority,
  id?: string,
): Task {
  const validation = validateTaskTitle(rawTitle);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  return {
    id: id ?? `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: rawTitle.trim(),
    category,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
  };
}

export function toggleTaskStatus(tasks: Task[], taskId: string): Task[] {
  return tasks.map((task) => (task.id === taskId ? { ...task, completed: !task.completed } : task));
}

export function removeTask(tasks: Task[], taskId: string): Task[] {
  return tasks.filter((task) => task.id !== taskId);
}

export function filterAndSortTasks(tasks: Task[], options: TaskFilterOptions): Task[] {
  const normalizedQuery = options.query.trim().toLocaleLowerCase('tr-TR');

  const filtered = tasks.filter((task) => {
    if (options.status === 'active' && task.completed) return false;
    if (options.status === 'completed' && !task.completed) return false;
    if (options.category !== 'Tümü' && task.category !== options.category) return false;
    if (
      normalizedQuery.length > 0 &&
      !task.title.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const priorityDiff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function calculateTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);
  const highPriorityPending = tasks.filter(
    (task) => !task.completed && task.priority === 'Yüksek',
  ).length;

  return {
    total,
    completed,
    active,
    completionRate,
    highPriorityPending,
  };
}
