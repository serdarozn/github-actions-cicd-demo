# Video Sunum & Canlı Demo Senaryosu (Serdar Özen)

Bu rehber, **"GitHub Actions ile CI/CD"** ödev videosunu **6-8 dakika** içinde akıcı, teknik olarak güçlü ve hocayı etkileyecek şekilde çekmen için hazırlandı.

---

## Kayıt Öncesi 1 Dakikalık Hazırlık

Tarayıcıda şu 3 sekmeyi önceden aç:
1. **GitHub Deposu:** `https://github.com/serdarozn/github-actions-cicd-demo`
2. **GitHub Actions Sekmesi:** `https://github.com/serdarozn/github-actions-cicd-demo/actions`
3. **Canlı Uygulama (GitHub Pages):** `https://serdarozn.github.io/github-actions-cicd-demo/`

Editörde (VS Code / IDE) açık olsun:
- `.github/workflows/ci-cd.yml`
- `src/App.tsx`
- Terminal (`c:\Users\Serdar\Desktop\bulut_odev`)

---

## Dakika Dakika Video Akışı

### 1. Giriş ve Konu Tanıtımı (~45 sn)
- Kendini tanıt: *"Merhaba hocam, ben Serdar Özen. Bulut Bilişim dersi kapsamında GitHub Actions ile CI/CD projemi anlatacağım."*
- Kısaca **CI (Sürekli Entegrasyon)** ve **CD (Sürekli Dağıtım)** nedir açıkla:
  - **CI:** Kod her gönderildiğinde otomatik lint, tip kontrolü, birim testleri, güvenlik taraması ve derlemenin bulut ortamında çalışması.
  - **CD:** Tüm kalite kapılarını geçen uygulamanın insan müdahalesi olmadan canlı ortama dağıtılması.

### 2. Canlı Uygulamayı Göster (~1 dk)
- **Canlı Uygulama** sekmesine geç (`https://serdarozn.github.io/github-actions-cicd-demo/`).
- Üstteki **CI/CD Telemetri Çubuğunu** özellikle göster:
  - *"Buradaki Sürüm, Commit SHA, Pipeline Run numarası ve derleme zamanı manuel yazılmadı; GitHub Actions derleme sırasında otomatik enjekte etti."*
- Bir görev ekle, tamamla olarak işaretle (uygulamanın gerçekten çalıştığını göster).
- **"CI/CD Pipeline Mimarisi"** sekmesine tıkla ve 6 aşamayı hızlıca gezerek mimariyi görsel olarak özetle.

### 3. `.github/workflows/ci-cd.yml` Kod İncelemesi (~1.5 dk)
- Editörde `.github/workflows/ci-cd.yml` dosyasını aç ve şu anahtar noktaları göster:
  1. `on:` (`push`, `pull_request`, `workflow_dispatch`)
  2. `concurrency:` (PR'larda eski çalışmayı iptal edip `main` dağıtımını koruma)
  3. Paralel çalışan ilk 3 iş: `quality`, `test` (**Matrix: Node 22 & 24**), `security` (`npm audit`)
  4. `needs: [quality, test, security]` kalite kapısı ile `build` + Artifact yükleme
  5. `docker-verify`: Bulut runner içinde `Dockerfile` ile Nginx konteynerinin derlenip `/health` smoke testinden geçmesi
  6. `deploy`: Yalnızca `main` dalında `actions/deploy-pages@v4` ile canlı dağıtım
- Kısaca ikinci iş akışı `.github/workflows/scheduled-health.yml` dosyasından da bahset (günlük `cron` + manuel canlı site sağlık kontrolü).

### 4. Canlı Demo A — Hatalı Kodun CI Tarafından Engellenmesi (~1.5 dk) *(En etkileyici kısım!)*
Hocaya CI'ın neden önemli olduğunu **canlı** kanıtla:
1. Terminalde yeni bir dal aç:
   ```powershell
   git checkout -b demo/hatali-kod
   ```
2. `src/utils/taskLogic.ts` dosyasında `validateTaskTitle` içindeki `if (trimmed.length < 3)` satırını geçici olarak `if (trimmed.length < 99)` yap (veya `src/App.tsx`'te kullanılmayan bir değişken bırak).
3. Commit edip pushla:
   ```powershell
   git add .
   git commit -m "demo: kasitli test hatasi"
   git push -u origin demo/hatali-kod
   ```
4. GitHub'da **Pull Request** aç (`demo/hatali-kod` -> `main`).
5. **Actions / PR Checks** ekranını göster:
   - `test` işinin kırmızı **X (Failed)** verdiğini, `build` ve `deploy` aşamalarının **hiç çalışmadığını (Skipped)** vurgula!
   - *"Gördüğünüz gibi hatalı kod kalite kapısına takıldı ve canlı ortama çıkması engellendi."*
6. Düzeltmek için `main` dalına dön (veya PR'da hatayı geri alıp commit atarak yeşile dönmesini göster):
   ```powershell
   git checkout main
   ```

### 5. Canlı Demo B — Başarılı Değişiklik ve Otomatik Canlı Dağıtım (CD) (~2 dk)
1. `package.json` dosyasındaki `"version": "1.0.0"` değerini `"1.1.0"` yap (veya `src/App.tsx` içindeki alt başlığa `v1.1` gibi görünür bir güncelleme ekle).
2. Terminalde gönder:
   ```powershell
   git add package.json
   git commit -m "release: v1.1.0 canli dagitim demosu"
   git push origin main
   ```
3. **GitHub Actions** sekmesine geç ve yeni başlayan **CI/CD Pipeline** çalışmasına tıkla:
   - Görsel DAG grafiğinde önce `quality`, `test (22)`, `test (24)`, `security` işlerinin paralel koştuğunu,
   - Ardından `build`, `docker-verify` ve en son `deploy` aşamasının yeşile döndüğünü göster.
   - Sayfanın altındaki **Artifacts** (`test-coverage-report`, `dist-production-bundle`) ve **Job Summary** tablolarını göster.
4. **Canlı Uygulama** sekmesine dönüp sayfayı yenile (`Ctrl + Shift + R`):
   - **Sürümün `v1.1.0` olduğunu, Commit SHA ve Run numarasının güncellendiğini** göster!
   - *"Tek bir `git push` komutu ile kodumuz test edildi, güvenlikten geçti, Docker konteynerinde doğrulandı ve canlı sunucuya otomatik olarak dağıtıldı."*

### 6. Bonus & Kapanış (~30 sn)
- Actions sekmesinde **"Zamanlanmış Sağlık & Güvenlik Kontrolü"** iş akışına girip **Run workflow** butonuna basarak manuel (`workflow_dispatch`) canlı sağlık raporunu gösterebilirsin.
- Kapanış: *"İzlediğiniz için teşekkür ederim hocam."*
