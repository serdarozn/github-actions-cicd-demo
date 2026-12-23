import { describe, expect, it } from 'vitest';
import type { Task } from '../types/task';
import {
  calculateTaskStats,
  createTask,
  filterAndSortTasks,
  removeTask,
  toggleTaskStatus,
  validateTaskTitle,
} from './taskLogic';

const sampleTasks: Task[] = [
  {
    id: '1',
    title: 'Docker imajını doğrula',
    category: 'Bulut',
    priority: 'Düşük',
    completed: false,
    createdAt: '2026-12-10T10:00:00.000Z',
  },
  {
    id: '2',
    title: 'GitHub Actions pipeline kur',
    category: 'CI/CD',
    priority: 'Yüksek',
    completed: false,
    createdAt: '2026-12-11T10:00:00.000Z',
  },
  {
    id: '3',
    title: 'Birim testleri yaz',
    category: 'Test',
    priority: 'Orta',
    completed: true,
    createdAt: '2026-12-12T10:00:00.000Z',
  },
];

describe('validateTaskTitle', () => {
  it('boş veya sadece boşluk içeren başlıkları reddeder', () => {
    expect(validateTaskTitle('').valid).toBe(false);
    expect(validateTaskTitle('   ').valid).toBe(false);
  });

  it('3 karakterden kısa başlıkları reddeder', () => {
    const result = validateTaskTitle('CI');
    expect(result.valid).toBe(false);
    expect(result.error).toContain('en az 3 karakter');
  });

  it('120 karakterden uzun başlıkları reddeder', () => {
    const longTitle = 'A'.repeat(121);
    expect(validateTaskTitle(longTitle).valid).toBe(false);
  });

  it('geçerli başlığı onaylar', () => {
    expect(validateTaskTitle('Yeni CI/CD iş akışı').valid).toBe(true);
  });
});

describe('createTask', () => {
  it('başlığı kırparak varsayılan olarak tamamlanmamış görev oluşturur', () => {
    const task = createTask('  Otomatik dağıtım ekle  ', 'CI/CD', 'Yüksek', 'custom-id');
    expect(task.id).toBe('custom-id');
    expect(task.title).toBe('Otomatik dağıtım ekle');
    expect(task.category).toBe('CI/CD');
    expect(task.priority).toBe('Yüksek');
    expect(task.completed).toBe(false);
  });

  it('geçersiz başlıkta hata fırlatır', () => {
    expect(() => createTask('a', 'Test', 'Orta')).toThrow();
  });
});

describe('toggleTaskStatus & removeTask', () => {
  it('belirtilen görevin tamamlanma durumunu tersine çevirir', () => {
    const updated = toggleTaskStatus(sampleTasks, '1');
    expect(updated.find((t) => t.id === '1')?.completed).toBe(true);
    expect(updated.find((t) => t.id === '2')?.completed).toBe(false);
  });

  it('belirtilen görevi listeden kaldırır', () => {
    const remaining = removeTask(sampleTasks, '2');
    expect(remaining).toHaveLength(2);
    expect(remaining.some((t) => t.id === '2')).toBe(false);
  });
});

describe('filterAndSortTasks', () => {
  it('aktif görevleri tamamlananlardan önce ve yüksek önceliği üstte sıralar', () => {
    const sorted = filterAndSortTasks(sampleTasks, {
      status: 'all',
      category: 'Tümü',
      query: '',
    });
    expect(sorted.map((t) => t.id)).toEqual(['2', '1', '3']);
  });

  it('durum, kategori ve arama metnine göre filtreler', () => {
    const activeOnly = filterAndSortTasks(sampleTasks, {
      status: 'active',
      category: 'Tümü',
      query: '',
    });
    expect(activeOnly).toHaveLength(2);

    const byCategory = filterAndSortTasks(sampleTasks, {
      status: 'all',
      category: 'Bulut',
      query: '',
    });
    expect(byCategory.map((t) => t.id)).toEqual(['1']);

    const byQuery = filterAndSortTasks(sampleTasks, {
      status: 'all',
      category: 'Tümü',
      query: 'actions',
    });
    expect(byQuery.map((t) => t.id)).toEqual(['2']);
  });
});

describe('calculateTaskStats', () => {
  it('toplam, tamamlanan, oran ve kritik bekleyen sayılarını doğru hesaplar', () => {
    const stats = calculateTaskStats(sampleTasks);
    expect(stats).toEqual({
      total: 3,
      completed: 1,
      active: 2,
      completionRate: 33,
      highPriorityPending: 1,
    });
  });

  it('boş listede sıfır değerlerini döndürür', () => {
    const stats = calculateTaskStats([]);
    expect(stats.total).toBe(0);
    expect(stats.completionRate).toBe(0);
    expect(stats.highPriorityPending).toBe(0);
  });
});
