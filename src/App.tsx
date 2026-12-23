import { useEffect, useState } from 'react';
import { Cloud, ExternalLink, GitPullRequestDraft, LayoutDashboard, Workflow } from 'lucide-react';
import { BuildBanner } from './components/BuildBanner';
import { PipelineVisualizer } from './components/PipelineVisualizer';
import { TaskManager } from './components/TaskManager';
import type { Task } from './types/task';
import { getBuildMetadata } from './utils/buildInfo';
import { INITIAL_TASKS } from './utils/taskLogic';

const STORAGE_KEY = 'bulut-gorev-tasks-v1';

function loadStoredTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_TASKS;
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as Task[];
    }
    return INITIAL_TASKS;
  } catch {
    return INITIAL_TASKS;
  }
}

type ActiveTab = 'tasks' | 'pipeline';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tasks');
  const [tasks, setTasks] = useState<Task[]>(loadStoredTasks);
  const meta = getBuildMetadata();

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // localStorage erişilemiyorsa sessizce devam et
    }
  }, [tasks]);

  function handleResetDefaults() {
    setTasks(INITIAL_TASKS);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <Cloud size={22} />
            </div>
            <div>
              <div className="brand-title-row">
                <h1>BulutGörev</h1>
                <span className="status-badge">
                  <span className="status-dot" />
                  CI/CD Aktif
                </span>
              </div>
              <p className="brand-sub">
                GitHub Actions ile CI/CD Projesi · Bulut Bilişim · Serdar Özen
              </p>
            </div>
          </div>

          <div className="header-actions">
            <a
              href={`${meta.repoUrl}/actions`}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary"
            >
              <GitPullRequestDraft size={16} />
              Actions Paneli
              <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </header>

      <main className="container main-content">
        <BuildBanner meta={meta} />

        <nav className="nav-tabs" aria-label="Uygulama Bölümleri">
          <button
            type="button"
            className={`nav-tab ${activeTab === 'tasks' ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab('tasks')}
          >
            <LayoutDashboard size={17} />
            Görev Yönetimi (Demo)
          </button>
          <button
            type="button"
            className={`nav-tab ${activeTab === 'pipeline' ? 'nav-tab-active' : ''}`}
            onClick={() => setActiveTab('pipeline')}
          >
            <Workflow size={17} />
            CI/CD Pipeline Mimarisi
          </button>
        </nav>

        {activeTab === 'tasks' ? (
          <TaskManager
            tasks={tasks}
            onTasksChange={setTasks}
            onResetDefaults={handleResetDefaults}
          />
        ) : (
          <PipelineVisualizer />
        )}
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>Bulut Bilişim Dersi — GitHub Actions ile CI/CD Uygulaması</span>
          <span>
            Hazırlayan: <strong>Serdar Özen</strong> · Vite + React + TypeScript + Docker + GitHub
            Actions
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
