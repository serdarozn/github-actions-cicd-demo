import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  Filter,
  ListChecks,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import type { StatusFilter, Task, TaskCategory, TaskPriority } from '../types/task';
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  calculateTaskStats,
  createTask,
  filterAndSortTasks,
  removeTask,
  toggleTaskStatus,
  validateTaskTitle,
} from '../utils/taskLogic';

interface TaskManagerProps {
  tasks: Task[];
  onTasksChange: (nextTasks: Task[]) => void;
  onResetDefaults: () => void;
}

export function TaskManager({ tasks, onTasksChange, onResetDefaults }: TaskManagerProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<TaskCategory>('CI/CD');
  const [priority, setPriority] = useState<TaskPriority>('Orta');
  const [error, setError] = useState<string | null>(null);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | 'Tümü'>('Tümü');
  const [query, setQuery] = useState('');

  const stats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  const visibleTasks = useMemo(
    () =>
      filterAndSortTasks(tasks, {
        status: statusFilter,
        category: categoryFilter,
        query,
      }),
    [tasks, statusFilter, categoryFilter, query],
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateTaskTitle(title);
    if (!validation.valid) {
      setError(validation.error ?? 'Geçersiz görev başlığı.');
      return;
    }

    const newTask = createTask(title, category, priority);
    onTasksChange([newTask, ...tasks]);
    setTitle('');
    setError(null);
  }

  return (
    <div className="stack-lg">
      {/* KPI Kartları */}
      <section className="kpi-grid" aria-label="Görev İstatistikleri">
        <article className="kpi-card">
          <div className="kpi-header">
            <span>Toplam Görev</span>
            <ListChecks size={18} className="accent-sky" />
          </div>
          <p className="kpi-number" data-testid="stat-total">
            {stats.total}
          </p>
          <span className="kpi-sub">{stats.active} görev devam ediyor</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span>Tamamlanan</span>
            <CheckCircle2 size={18} className="accent-emerald" />
          </div>
          <p className="kpi-number" data-testid="stat-completed">
            {stats.completed}
          </p>
          <span className="kpi-sub">Otomasyon doğrulamaları</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span>İlerleme Oranı</span>
            <span className="badge-soft-emerald">%{stats.completionRate}</span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={stats.completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
          </div>
          <span className="kpi-sub">Sprint teslimat durumu</span>
        </article>

        <article className="kpi-card">
          <div className="kpi-header">
            <span>Kritik Bekleyen</span>
            <AlertTriangle size={18} className="accent-rose" />
          </div>
          <p className="kpi-number" data-testid="stat-high-pending">
            {stats.highPriorityPending}
          </p>
          <span className="kpi-sub">Yüksek öncelikli açık iş</span>
        </article>
      </section>

      {/* Görev Ekleme Formu */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Yeni Bulut / CI-CD Görevi Ekle</h2>
            <p>
              Eklenen görevler tarayıcıda saklanır ve birim testleriyle doğrulanmış kurallardan
              geçer.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="task-form" noValidate>
          <div className="form-main">
            <label htmlFor="task-title" className="sr-only">
              Görev Başlığı
            </label>
            <input
              id="task-title"
              type="text"
              className="input"
              placeholder="Örn: Pull Request kalite kontrolünü test et..."
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              maxLength={120}
            />
          </div>

          <div className="form-controls">
            <select
              aria-label="Kategori"
              className="select"
              value={category}
              onChange={(e) => setCategory(e.target.value as TaskCategory)}
            >
              {TASK_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <select
              aria-label="Öncelik"
              className="select"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
            >
              {TASK_PRIORITIES.map((prio) => (
                <option key={prio} value={prio}>
                  Öncelik: {prio}
                </option>
              ))}
            </select>

            <button type="submit" className="btn btn-primary">
              <Plus size={16} />
              Görev Ekle
            </button>
          </div>
        </form>

        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </section>

      {/* Filtreleme ve Liste */}
      <section className="panel">
        <div className="toolbar">
          <div className="pill-group" role="group" aria-label="Durum Filtresi">
            {(
              [
                ['all', 'Tümü'],
                ['active', 'Aktif'],
                ['completed', 'Tamamlanan'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`pill ${statusFilter === value ? 'pill-active' : ''}`}
                onClick={() => setStatusFilter(value)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="toolbar-right">
            <div className="input-icon-wrap">
              <Search size={15} className="input-icon" />
              <input
                type="search"
                aria-label="Görevlerde ara"
                className="input input-compact"
                placeholder="Görev ara..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="input-icon-wrap">
              <Filter size={15} className="input-icon" />
              <select
                aria-label="Kategori Filtresi"
                className="select select-compact"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value as TaskCategory | 'Tümü')}
              >
                <option value="Tümü">Tüm Kategoriler</option>
                {TASK_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-ghost"
              onClick={onResetDefaults}
              title="Varsayılan demo görevlerine dön"
            >
              <RotateCcw size={15} />
              Sıfırla
            </button>
          </div>
        </div>

        {visibleTasks.length === 0 ? (
          <div className="empty-state">
            <p>Seçilen filtrelere uygun görev bulunamadı.</p>
          </div>
        ) : (
          <ul className="task-list" aria-label="Görev Listesi">
            {visibleTasks.map((task) => (
              <li key={task.id} className={`task-item ${task.completed ? 'task-completed' : ''}`}>
                <button
                  type="button"
                  className="task-toggle"
                  onClick={() => onTasksChange(toggleTaskStatus(tasks, task.id))}
                  aria-label={
                    task.completed
                      ? `${task.title} görevini aktif yap`
                      : `${task.title} görevini tamamla`
                  }
                >
                  {task.completed ? (
                    <CheckCircle2 size={20} className="accent-emerald" />
                  ) : (
                    <Circle size={20} className="text-muted" />
                  )}
                </button>

                <div className="task-content">
                  <span className="task-title">{task.title}</span>
                  <div className="task-tags">
                    <span className="tag tag-category">{task.category}</span>
                    <span
                      className={`tag tag-priority-${task.priority.toLocaleLowerCase('tr-TR')}`}
                    >
                      {task.priority}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-icon-danger"
                  onClick={() => onTasksChange(removeTask(tasks, task.id))}
                  aria-label={`${task.title} görevini sil`}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
