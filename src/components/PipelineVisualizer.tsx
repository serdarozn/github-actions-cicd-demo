import { useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Code2,
  Container,
  FlaskConical,
  Rocket,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { PIPELINE_STAGES, type PipelineStage } from '../data/pipelineStages';

const STAGE_ICONS: Record<string, typeof CheckCircle2> = {
  quality: Sparkles,
  test: FlaskConical,
  security: ShieldCheck,
  build: Wrench,
  'docker-verify': Container,
  deploy: Rocket,
};

export function PipelineVisualizer() {
  const [selectedId, setSelectedId] = useState<string>(PIPELINE_STAGES[0].id);

  const activeStage: PipelineStage =
    PIPELINE_STAGES.find((stage) => stage.id === selectedId) ?? PIPELINE_STAGES[0];

  return (
    <div className="stack-lg">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>GitHub Actions CI/CD Akış Mimarisi</h2>
            <p>
              Bir aşamaya tıklayarak ilgili GitHub Actions işinin (job) görevini, kullanılan
              özellikleri ve gerçek YAML yapılandırmasını inceleyin.
            </p>
          </div>
          <span className="badge-soft-sky">6 Aşamalı Otomatik Boru Hattı</span>
        </div>

        <div className="pipeline-flow" role="tablist" aria-label="CI/CD Aşamaları">
          {PIPELINE_STAGES.map((stage, index) => {
            const Icon = STAGE_ICONS[stage.id] ?? CheckCircle2;
            const isSelected = stage.id === activeStage.id;

            return (
              <div key={stage.id} className="pipeline-node-wrap">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`pipeline-node ${isSelected ? 'pipeline-node-active' : ''}`}
                  onClick={() => setSelectedId(stage.id)}
                >
                  <div className="pipeline-node-top">
                    <span className={`phase-pill phase-${stage.phase.toLowerCase()}`}>
                      {stage.phase} #{stage.stepNumber}
                    </span>
                    <span className="pipeline-duration">{stage.durationHint}</span>
                  </div>
                  <div className="pipeline-node-title">
                    <Icon size={18} />
                    <span>{stage.title}</span>
                  </div>
                  <code className="pipeline-job-id">job: {stage.jobId}</code>
                </button>
                {index < PIPELINE_STAGES.length - 1 && (
                  <ArrowRight size={18} className="pipeline-arrow" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>

        <article className="stage-detail" aria-live="polite">
          <div className="stage-detail-info">
            <div className="stage-detail-header">
              <span className={`phase-pill phase-${activeStage.phase.toLowerCase()}`}>
                {activeStage.phase === 'CI' ? 'Sürekli Entegrasyon (CI)' : 'Sürekli Dağıtım (CD)'}
              </span>
              <h3>
                {activeStage.stepNumber}. {activeStage.title}
              </h3>
            </div>
            <p className="stage-summary">{activeStage.summary}</p>

            <div className="feature-chips">
              {activeStage.features.map((feature) => (
                <span key={feature} className="feature-chip">
                  <CheckCircle2 size={14} className="accent-emerald" />
                  {feature}
                </span>
              ))}
            </div>
          </div>

          <div className="stage-code-card">
            <div className="code-header">
              <Code2 size={15} />
              <span>.github/workflows/ci-cd.yml</span>
            </div>
            <pre className="code-block">
              <code>{activeStage.yamlSnippet}</code>
            </pre>
          </div>
        </article>
      </section>

      <section className="panel scheduled-card">
        <div className="scheduled-icon">
          <CalendarClock size={22} className="accent-amber" />
        </div>
        <div>
          <h3>2. İş Akışı: Zamanlanmış Canlı Sağlık & Güvenlik Kontrolü</h3>
          <p>
            <code>.github/workflows/scheduled-health.yml</code> dosyası her gün sabah{' '}
            <strong>09:00 (UTC 06:00)</strong> saatinde cron tetikleyicisi ile (veya{' '}
            <code>workflow_dispatch</code> ile manuel olarak) çalışır; canlı GitHub Pages sitesinin
            HTTP yanıt süresini ölçer ve bağımlılık güvenlik taraması raporunu GitHub Actions
            özetine yazar.
          </p>
        </div>
      </section>
    </div>
  );
}
