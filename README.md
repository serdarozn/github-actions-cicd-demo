# BulutGörev — GitHub Actions ile CI/CD Projesi

[![CI/CD Pipeline](https://github.com/serdarozn/github-actions-cicd-demo/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/serdarozn/github-actions-cicd-demo/actions/workflows/ci-cd.yml)
[![Zamanlanmış Sağlık Kontrolü](https://github.com/serdarozn/github-actions-cicd-demo/actions/workflows/scheduled-health.yml/badge.svg)](https://github.com/serdarozn/github-actions-cicd-demo/actions/workflows/scheduled-health.yml)

> **Ders:** Bulut Bilişim  
> **Konu:** GitHub Actions ile CI/CD (Sürekli Entegrasyon ve Sürekli Dağıtım)  
> **Öğrenci:** Serdar Özen  
> **Canlı Uygulama (CD):** https://serdarozn.github.io/github-actions-cicd-demo/

---

## Proje Özeti

Bu proje, modern bulut yazılım geliştirme süreçlerinde **GitHub Actions** kullanarak uçtan uca otomatik bir **CI/CD (Continuous Integration / Continuous Deployment)** boru hattının nasıl tasarlanıp işletildiğini göstermek amacıyla geliştirilmiştir.

Proje iki ana bileşenden oluşur:

1. **BulutGörev Web Uygulaması (React + TypeScript + Vite):**
   - Görev ekleme, önceliklendirme, filtreleme, arama ve istatistik hesaplama özelliklerine sahip etkileşimli bir arayüz sunar.
   - Üst bölümdeki **Canlı CI/CD Telemetri Çubuğu**, GitHub Actions derlemesi sırasında otomatik olarak enjekte edilen **Sürüm**, **Commit SHA**, **Pipeline Çalışma Numarası (`run_number`)**, **Dal (`branch`)** ve **Derleme Zamanı** bilgilerini gerçek zamanlı gösterir.
   - **CI/CD Pipeline Mimarisi** sekmesi ile her aşamanın görevi ve ilgili YAML kodu doğrudan arayüzden incelenebilir.
2. **GitHub Actions İş Akışları (`.github/workflows/`):**
   - `ci-cd.yml`: Kod kalitesi, matris testleri, güvenlik taraması, üretim derlemesi, Docker konteyner sağlık testi ve GitHub Pages canlı dağıtımı.
   - `scheduled-health.yml`: Zamanlanmış (`cron`) ve manuel (`workflow_dispatch`) canlı site erişilebilirlik ve güvenlik denetimi.

---

## CI/CD Boru Hattı Mimarisi

```mermaid
flowchart LR
    A[Git Push / Pull Request] --> B[1. Kod Kalitesi\nESLint + Prettier + TypeScript]
    A --> C[2. Matris Testler\nNode.js 22 & 24 + Vitest Coverage]
    A --> D[3. Güvenlik Taraması\nnpm audit --audit-level=high]
    B --> E[4. Üretim Derlemesi\nVite Build + CI Meta Veri + Artifact]
    C --> E
    D --> E
    E --> F[5. Docker Doğrulama\nMulti-stage Nginx + /health Smoke Test]
    E --> G[6. Canlı Dağıtım - CD\nGitHub Pages - yalnızca main]
    F --> G
```

### Kullanılan GitHub Actions Özellikleri

| Özellik | Açıklama |
| --- | --- |
| **Tetikleyiciler (`on`)** | `push`, `pull_request`, `workflow_dispatch` (manuel) ve `schedule` (`cron`) |
| **Kalite Kapısı (`needs`)** | `quality`, `test` ve `security` işleri geçmeden `build` ve `deploy` çalışmaz |
| **Matris Stratejisi (`matrix`)** | Testler aynı anda **Node.js 22** ve **Node.js 24** ortamlarında paralel koşar |
| **Önbellekleme (`cache: 'npm'`)** | Bağımlılık kurulum süresi hızlandırılır |
| **Eşzamanlılık (`concurrency`)** | PR dallarında eski çalışmalar iptal edilir, `main` dağıtımları korunur |
| **Artifact Yönetimi** | Test kapsama raporu (`coverage/`) ve üretim çıktısı (`dist/`) saklanır |
| **Docker Smoke Test** | Bulut runner üzerinde multi-stage Nginx konteyneri ayağa kaldırılıp `/health` doğrulanır |
| **Koşullu CD & Environment** | Yalnızca `main` dalında `github-pages` ortamına otomatik dağıtım yapılır |
| **Adım Özetleri (`GITHUB_STEP_SUMMARY`)** | Her işin sonucu GitHub Actions ekranında Markdown raporu olarak sunulur |

---

## Yerel Geliştirme ve Doğrulama Komutları

```bash
# Bağımlılıkları yükle
npm ci

# Geliştirme sunucusunu başlat
npm run dev

# Statik analiz, biçimlendirme ve tip kontrolü
npm run lint
npm run format:check
npm run typecheck

# Birim ve bileşen testlerini kod kapsama raporuyla çalıştır
npm run test:coverage

# Güvenlik taraması
npm audit --audit-level=high

# Üretim derlemesi
npm run build
```

---

## Proje Yapısı

```text
.
├── .github/
│   └── workflows/
│       ├── ci-cd.yml              # 6 aşamalı ana CI/CD boru hattı
│       └── scheduled-health.yml   # Günlük cron + manuel canlı sağlık kontrolü
├── src/
│   ├── components/
│   │   ├── BuildBanner.tsx        # CI/CD build meta veri çubuğu
│   │   ├── PipelineVisualizer.tsx # İnteraktif pipeline mimari görünümü
│   │   └── TaskManager.tsx        # Demo görev yönetimi ekranı
│   ├── data/
│   │   └── pipelineStages.ts      # Aşama açıklamaları ve YAML kesitleri
│   ├── types/
│   │   └── task.ts                # TypeScript veri modelleri
│   ├── utils/
│   │   ├── buildInfo.ts           # Ortam değişkeni okuyucu
│   │   ├── buildInfo.test.ts      # Meta veri birim testleri
│   │   ├── taskLogic.ts           # İş mantığı (doğrulama, filtre, istatistik)
│   │   └── taskLogic.test.ts      # İş mantığı birim testleri
│   ├── App.tsx                    # Ana uygulama bileşeni
│   └── App.test.tsx               # Arayüz entegrasyon testleri
├── Dockerfile                     # Multi-stage (Node 24 + Nginx Alpine)
├── nginx.conf                     # /health uç noktası ve SPA yönlendirmesi
└── VIDEO_SENARYOSU.md             # Sunum ve canlı demo video rehberi
```
