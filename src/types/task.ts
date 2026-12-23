export type TaskCategory = 'CI/CD' | 'Bulut' | 'Test' | 'Güvenlik';
export type TaskPriority = 'Düşük' | 'Orta' | 'Yüksek';
export type StatusFilter = 'all' | 'active' | 'completed';

export interface Task {
  id: string;
  title: string;
  category: TaskCategory;
  priority: TaskPriority;
  completed: boolean;
  createdAt: string;
}

export interface TaskFilterOptions {
  status: StatusFilter;
  category: TaskCategory | 'Tümü';
  query: string;
}

export interface TaskStats {
  total: number;
  completed: number;
  active: number;
  completionRate: number;
  highPriorityPending: number;
}
