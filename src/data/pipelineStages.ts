export interface PipelineStage {
  id: string;
  stepNumber: number;
  jobId: string;
  title: string;
  phase: 'CI' | 'CD';
  durationHint: string;
  summary: string;
  features: string[];
  yamlSnippet: string;
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'quality',
    stepNumber: 1,
    jobId: 'quality',
    title: 'Kod Kalitesi & Tip Kontrolü',
    phase: 'CI',
    durationHint: '~25 sn',
    summary:
      'Her push ve Pull Request işleminde ESLint kuralları, Prettier kod biçimlendirmesi ve TypeScript derleyici tip kontrolü otomatik olarak denetlenir. Hatalı kod bir sonraki aşamaya geçemez.',
    features: ['actions/checkout@v4', 'NPM Önbellekleme (cache)', 'ESLint + Prettier + tsc'],
    yamlSnippet: `quality:
  name: Kod Kalitesi & Tip Kontrolü
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: 24
        cache: 'npm'
    - run: npm ci
    - run: npm run lint
    - run: npm run format:check
    - run: npm run typecheck`,
  },
  {
    id: 'test',
    stepNumber: 2,
    jobId: 'test',
    title: 'Matrix Otomatik Testler',
    phase: 'CI',
    durationHint: '~35 sn',
    summary:
      'Birim ve bileşen testleri Vitest ile aynı anda hem Node.js 22 hem de Node.js 24 ortamlarında paralel çalıştırılır. Kod kapsama (coverage) raporu Artifact olarak saklanır.',
    features: ['Matrix Strategy (Node 22 & 24)', 'Vitest + Coverage', 'upload-artifact@v4'],
    yamlSnippet: `test:
  name: Otomatik Testler (Node \${{ matrix.node-version }})
  runs-on: ubuntu-latest
  strategy:
    fail-fast: false
    matrix:
      node-version: [22, 24]
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: \${{ matrix.node-version }}
        cache: 'npm'
    - run: npm ci
    - run: npm run test:coverage`,
  },
  {
    id: 'security',
    stepNumber: 3,
    jobId: 'security',
    title: 'Güvenlik & Bağımlılık Taraması',
    phase: 'CI',
    durationHint: '~15 sn',
    summary:
      'Projede kullanılan tüm açık kaynak paketler npm audit ile taranır. Yüksek veya kritik güvenlik açığı tespit edilirse dağıtım durdurulur.',
    features: ['Paralel İş (Job)', 'npm audit --audit-level=high', 'GITHUB_STEP_SUMMARY'],
    yamlSnippet: `security:
  name: Güvenlik Taraması
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
      with:
        node-version: 24
    - run: npm audit --audit-level=high`,
  },
  {
    id: 'build',
    stepNumber: 4,
    jobId: 'build',
    title: 'Üretim Derlemesi & Meta Veri',
    phase: 'CI',
    durationHint: '~25 sn',
    summary:
      'Kalite kapısını (quality, test, security) geçen kodlar üretim paketi olarak derlenir. GitHub Commit SHA, Çalışma Numarası ve Dal adı build sırasında uygulamaya enjekte edilir.',
    features: ['needs: [quality, test, security]', 'Ortam Değişkenleri', 'Pages & Dist Artifact'],
    yamlSnippet: `build:
  name: Üretim Derlemesi (Build)
  needs: [quality, test, security]
  runs-on: ubuntu-latest
  env:
    VITE_COMMIT_SHA: \${{ github.sha }}
    VITE_BUILD_NUMBER: \${{ github.run_number }}
    VITE_BRANCH: \${{ github.ref_name }}
  steps:
    - run: npm run build
    - uses: actions/upload-pages-artifact@v3
      with:
        path: dist`,
  },
  {
    id: 'docker-verify',
    stepNumber: 5,
    jobId: 'docker-verify',
    title: 'Docker Konteyner Doğrulama',
    phase: 'CI',
    durationHint: '~40 sn',
    summary:
      'Çok aşamalı (multi-stage) Dockerfile bulut runner üzerinde derlenir, Nginx konteyneri ayağa kaldırılır ve /health uç noktasına canlı HTTP 200 sağlık testi yapılır.',
    features: ['Multi-stage Dockerfile', 'Nginx Alpine', 'HTTP /health Smoke Test'],
    yamlSnippet: `docker-verify:
  name: Docker Konteyner Doğrulaması
  needs: [build]
  runs-on: ubuntu-latest
  steps:
    - uses: actions/checkout@v4
    - run: docker build -t bulut-gorev:ci .
    - run: |
        docker run -d --name app-check -p 8080:80 bulut-gorev:ci
        sleep 2
        curl -f http://localhost:8080/health
        docker rm -f app-check`,
  },
  {
    id: 'deploy',
    stepNumber: 6,
    jobId: 'deploy',
    title: 'GitHub Pages Otomatik Dağıtım',
    phase: 'CD',
    durationHint: '~20 sn',
    summary:
      'Yalnızca main dalına yapılan ve tüm CI kapılarını geçen değişiklikler sıfır manuel müdahale ile canlı GitHub Pages ortamına dağıtılır.',
    features: ['Koşullu Dağıtım (if main)', 'GitHub Environment', 'actions/deploy-pages@v4'],
    yamlSnippet: `deploy:
  name: Canlı Dağıtım (GitHub Pages)
  needs: [build, docker-verify]
  if: github.ref == 'refs/heads/main' && github.event_name != 'pull_request'
  environment:
    name: github-pages
    url: \${{ steps.deployment.outputs.page_url }}
  steps:
    - id: deployment
      uses: actions/deploy-pages@v4`,
  },
];
