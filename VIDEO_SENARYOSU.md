# Video Sunum & Konuşma Metni — Serdar Özen (~6 Dakika)

Bu senaryo, dersteki örnek sunum videosuyla **birebir aynı akış ve profesyonellikte** (4 slaytlık HTML sunum + canlı uygulama ve GitHub Actions demosu) hazırlandı.

---

## Kayıt Öncesi 1 Dakikalık Hazırlık

Tarayıcıda şu 4 sekmeyi yan yana aç (kameranı sol alt köşeye alabilirsin — slaytların alt boşluğu kamerana göre ayarlandı):
1. **Sunum:** `c:\Users\Serdar\Desktop\bulut_odev\sunum.html` (dosyaya çift tıklayıp Chrome'da aç, **Tam Ekran** yapabilirsin)
2. **GitHub Deposu:** `https://github.com/serdarozn/github-actions-cicd-demo`
3. **GitHub Actions Sekmesi:** `https://github.com/serdarozn/github-actions-cicd-demo/actions`
4. **Canlı Uygulama (GitHub Pages):** `https://serdarozn.github.io/github-actions-cicd-demo/`

---

## BÖLÜM 1: Sunum (`sunum.html`) — ~1 Dakika 45 Saniye

### Slayt 1 — Tanım ve Kurulum (~25 sn)
> "Merhaba hocam, ben Serdar Özen. Bulut Bilişim dersi kapsamındaki projem **GitHub Actions ile CI/CD**.
>
> GitHub Actions, kod depomuzun doğrudan içine gömülü, olay güdümlü bir bulut otomasyon platformudur. Kendi bilgisayarımıza hiçbir CI sunucusu kurmadan, her `git push` veya `Pull Request` işleminde GitHub bulutunda hazır Linux, Windows veya macOS sanal makineleri yani runner'lar ayağa kalkar. `.github/workflows` altındaki YAML dosyalarıyla kod analizi, otomatik testler, güvenlik taraması ve sürekli dağıtım süreçleri sıfır manuel müdahale ile yürütülür."

*(Sağ ok tuşuna bas → Slayt 2)*

### Slayt 2 — Ücretlendirme ve Sürümler (~30 sn)
> "Ücretlendirme modeline baktığımızda; GitHub Actions açık kaynak yani **Public** depolarda tamamen **ücretsiz ve sınırsızdır**, kredi kartı gerektirmez. Özel yani **Private** depolarda ise bulut bilişimin kullandığın kadar öde modeli devrededir:
>
> Ücretsiz planda aylık **2.000 Linux dakikası** ve 500 MB depolama gelir. Pro ve Team planları kullanıcı başı aylık **4 dolar** olup 3.000 dakika sunar; ayrıca üniversite `.edu` e-postamızla **GitHub Student Developer Pack** üzerinden Pro sürümü tamamen ücretsiz kullanabiliyoruz. Kurumsal Enterprise planı ise 21 dolar karşılığında 50.000 dakika ve büyük runner'lar sağlar. Kota aşımında Linux dakikası sadece 0,006 dolardır; kendi sunucunuzu Self-Hosted Runner olarak bağlarsanız dakika ücreti alınmaz."

*(Sağ ok tuşuna bas → Slayt 3)*

### Slayt 3 — Rakip Analizi (~25 sn)
> "Rakipleriyle karşılaştırdığımızda; **Jenkins** açık kaynaklı ve güçlüdür ancak kendi sunucunuza kurup 7/24 bakım ve güvenlik güncellemesini sizin yönetmeniz gerekir. **GitLab CI/CD** tek çatı altında çok güçlüdür ama kodunuz GitHub'daysa platform taşıması gerektirir. **CircleCI** ve **Azure Pipelines** ise ayrı hesap bağlantısı ve webhook ayarı ister. GitHub Actions'ın en büyük farkı, doğrudan kod deposuyla yerel çalışması ve **20 binden fazla hazır Action Marketplace** eklentisine sahip olmasıdır."

*(Sağ ok tuşuna bas → Slayt 4)*

### Slayt 4 — Mimari ve Canlı Demo Geçişi (~25 sn)
> "Ben de bu proje kapsamında **BulutGörev** adını verdiğim React ve TypeScript tabanlı bir web uygulaması geliştirip buna **6 aşamalı gerçek bir CI/CD boru hattı** kurdum.
>
> Kod gönderildiğinde sırasıyla kod kalitesi ve güvenlik taraması, **Node.js 22 ve 24** üzerinde paralel matris testleri, üretim derlemesi, bulutta **Nginx Docker** konteyner sağlık doğrulaması ve son olarak yalnızca `main` dalı için **GitHub Pages** canlı dağıtımı otomatik çalışıyor. Ayrıca ikinci bir zamanlanmış `cron` iş akışı da her gün canlı sitenin sağlığını denetliyor. Şimdi bunu canlı olarak inceleyelim."

---

## BÖLÜM 2: Canlı Uygulama ve GitHub Actions İncelemesi — ~4 Dakika

### Adım 1 — GitHub Deposu ve `.github/workflows` İncelemesi (~1 dk)
*(GitHub Deposu sekmesine geç)*
> "Şu an GitHub üzerindeki açık depomuzdayız. Gördüğünüz gibi üstte canlı **CI/CD Pipeline** ve **Zamanlanmış Sağlık Kontrolü** durum rozetlerimiz yeşil yani geçer durumda.
>
> `.github/workflows/ci-cd.yml` dosyasına girdiğimizde tüm boru hattının kod olarak tanımlandığını görüyoruz: `push`, `pull_request` ve manuel `workflow_dispatch` tetikleyicileri var. İlk 3 iş olan `quality`, `test` — burada **Node 22 ve 24 matris stratejisi** var — ve `security` paralel çalışıyor. `build` işi `needs` komutuyla bu üçü geçmeden asla çalışmıyor; yani bir **kalite kapısı** oluşturuyoruz. Devamında `docker-verify` işi bulut runner içinde `Dockerfile`'ı derleyip Nginx konteynerinin `/health` uç noktasına canlı istek atıyor. En sonda `deploy` işi sadece `main` dalı için uygulamayı GitHub Pages'e yayınlıyor."

### Adım 2 — Kalite Kapısı Kanıtı (Hatalı PR'ın Engellenmesi) (~30 sn)
*(GitHub Actions sekmesine veya Pull Requests sekmesine geç — kapalı/test edilmiş kırmızı PR örneğini göster)*
> "CI'ın en kritik faydasını göstermek için bilerek test kuralını bozan bir Pull Request oluşturmuştum. Bakın burada `test` aşaması kırmızıya dönerek hatayı yakaladı; bu yüzden `build`, `docker-verify` ve `deploy` aşamaları hiç çalıştırılmadı. Hatalı kodun canlı ortama sızması tamamen engellenmiş oldu."

### Adım 3 — Canlı Değişiklik ve Gerçek Zamanlı CI/CD Tetikleme (~1 dk 30 sn)
*(GitHub Deposunda `package.json` dosyasını aç -> sağ üstteki kalem simgesine `Edit this file` tıkla -> `"version": "1.0.0"` satırını `"1.1.0"` yap -> `Commit changes` -> `Commit directly to the main branch` -> Commit!)*
*(İstersen VS Code terminalden `git push` ile de yapabilirsin; tarayıcıdan direkt Commit yapmak kamerada hiç pencere değiştirmeden çok temiz görünür!)*

> "Şimdi canlı olarak yeni bir sürüm yayınlayalım. `package.json` içindeki sürümü `1.0.0`'dan `1.1.0`'a güncelleyip `main` dalına commit atıyorum.
>
> Hemen **Actions** sekmesine geçiyoruz... Gördüğünüz gibi tek bir commit ile **CI/CD Pipeline** bulut runner'lar üzerinde otomatik tetiklendi! Grafiğe tıkladığımızda ilk aşamada Kod Kalitesi, Node 22 ve Node 24 Matris Testleri ile Güvenlik Taramasının paralel olarak başladığını görüyoruz."

*(Pipeline çalışırken 15-20 sn boşlukta 2. iş akışını veya önceki çalışmanın Artifact + Job Summary raporlarını göster — tıpkı örnek videoda Replit menülerini gezdikleri gibi!)*
> "Bu aşamalar bulutta çalışırken ikinci iş akışımız olan **Zamanlanmış Sağlık & Güvenlik Kontrolü**'ne bakalım: Bu iş akışı her gün sabah 09:00'da cron ile çalışıp canlı sitenin HTTP 200 döndüğünü ve yanıt süresini raporluyor; istersek buradan **Run workflow** diyerek manuel de tetikleyebiliyoruz."

*(Ana CI/CD Pipeline çalışmasına geri dön — tüm kutular yeşile dönmüş olacak; dilersen kayıt sırasında beklerken 20 saniyelik yeri kesebilirsin)*
> "Evet, tüm aşamalar başarıyla tamamlandı: ESLint, Prettier, TypeScript, iki farklı Node sürümünde 22 test, güvenlik taraması, Docker konteyner sağlık testi ve GitHub Pages canlı dağıtımı yeşile döndü. Sayfanın altında üretilen **test-coverage-report** ve **dist-production-bundle** artifact dosyaları ile Markdown özet tablolarını görebiliyoruz."

### Adım 4 — Canlı Sitede Otomatik Güncellemeyi Doğrulama (~1 dk)
*(Canlı Uygulama sekmesine geç: `https://serdarozn.github.io/github-actions-cicd-demo/` ve sayfayı yenile `Ctrl + Shift + R`)*

> "Şimdi canlı uygulamamızı yeniliyoruz... Bakın üstteki **CI/CD Telemetri Çubuğu**'nda sürüm otomatik olarak **v1.1.0** oldu, yeni **Commit SHA**, **Run numarası** ve derleme zamanı güncellendi. Yani hiçbir sunucuya dosya yüklemeden, tek bir commit ile kodumuz test edilip canlı HTTPS ortamına aktarıldı.
>
> Uygulamayı da hızlıca deneyelim: Yeni bir görev ekleyelim — örneğin *'Bulut Bilişim videosunu hocaya gönder'* — ekleyip tamamlandı olarak işaretliyorum; üstteki istatistik ve ilerleme oranı anlık güncelleniyor. Ayrıca **CI/CD Pipeline Mimarisi** sekmesinde her aşamanın detayını ve YAML kodunu inceleyebiliyoruz.
>
> Bu şekilde kendi bilgisayarımıza hiçbir CI sunucusu kurmadan, GitHub Actions ile uçtan uca otomatik test, Docker doğrulaması ve canlı dağıtım sürecini kurmuş olduk. İzlediğiniz için teşekkür ederim hocam."
