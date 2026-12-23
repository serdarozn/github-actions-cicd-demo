import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('BulutGörev Uygulaması', () => {
  it('uygulama başlığını ve CI/CD derleme bilgi çubuğunu görüntüler', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /BulutGörev/i })).toBeInTheDocument();
    expect(screen.getByTestId('build-banner')).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('5');
  });

  it('yeni görev eklenmesini ve boş girişte doğrulama hatasını yönetir', () => {
    render(<App />);

    const submitButton = screen.getByRole('button', { name: /Görev Ekle/i });
    fireEvent.click(submitButton);
    expect(screen.getByRole('alert')).toHaveTextContent('boş bırakılamaz');

    const input = screen.getByPlaceholderText(/Pull Request kalite kontrolünü/i);
    fireEvent.change(input, { target: { value: 'Canlı dağıtım videosunu kaydet' } });
    fireEvent.click(submitButton);

    expect(screen.getByText('Canlı dağıtım videosunu kaydet')).toBeInTheDocument();
    expect(screen.getByTestId('stat-total')).toHaveTextContent('6');
  });

  it('CI/CD Pipeline Mimarisi sekmesine geçiş yapar ve aşama detaylarını gösterir', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /CI\/CD Pipeline Mimarisi/i }));
    expect(screen.getByText(/GitHub Actions CI\/CD Akış Mimarisi/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /GitHub Pages Otomatik Dağıtım/i }));
    expect(screen.getAllByText(/actions\/deploy-pages@v4/i).length).toBeGreaterThanOrEqual(1);
  });

  it('görev tamamlama ve silme işlemlerini günceller', () => {
    render(<App />);

    const completeButtons = screen.getAllByRole('button', { name: /görevini tamamla/i });
    fireEvent.click(completeButtons[0]);
    expect(screen.getByTestId('stat-completed')).toHaveTextContent('4');

    const deleteButtons = screen.getAllByRole('button', { name: /görevini sil/i });
    fireEvent.click(deleteButtons[0]);
    expect(screen.getByTestId('stat-total')).toHaveTextContent('4');
  });
});
