# COFFEELAB — Real-Time 3D Physics Coffee Studio

Bu sürüm, kahve dökme sahnesini önceden render edilmiş video (WebM/MP4) yerine **gerçek zamanlı 3D fizik simülasyonu**, **gerçek 3D tarama `.glb` modeller** ve **2K `.hdr` stüdyo aydınlatması** ile çalıştırır.

## 3D Fizik ve Görsel Mimari

- **Gerçek Zamanlı Fizik (`@react-three/rapier`):**
  - Kase başlangıçta tamamen boş açılır; kullanıcı kahve ekledikçe metal kepçe kinematik fizik oluğuyla eğilir.
  - **Çekirdek modu:** Yalnızca kepçeden dökülen gerçek taranmış `coffee_bean_opt.glb` taneleri fizikle kase içinde tek tek birikir.
  - **Öğütülmüş mod:** İnce kahve tozu akar ve granüllü mat toz dokulu `GroundPowderMound` tepeciği yumuşakça yükselir.
- **3D Modeller ve Stüdyo Ortamı (`public/assets-manifest.json`):**
  - `public/hdr/studio.hdr`: 2K gerçek stüdyo HDRI yansıması ve bulanıklaştırılmış 360° arka plan
  - `public/models/sack.glb`: Ana kahve kasesi / çuvalı
  - `public/models/scoop.glb`: Kahve kepçesi
  - `public/models/coffee_bean_opt.glb`: WebGL PBR için optimize edilmiş gerçek taranmış kahve çekirdeği (3.728 üçgen)
  - `public/models/grinder.glb`: Antika el değirmeni
  - `public/models/mug.glb`: Fincan + altlık + özel GLSL domain-warped fBM kahve buharı
- **Sinematik Post-Processing & Kamera:** `ACESFilmicToneMapping`, `BokehPass` (alan derinliği), `UnrealBloomPass`, `LuxuryStudioAtmosphere` GLSL arka plan ışığı, açılışta yavaş sinematik kamera yaklaşması (`CinematicCameraRig`), sınırlı `OrbitControls` ve WebGL hata yakalayıcısı (`StageErrorBoundary`).

## Kurulum

```powershell
npm install
npm run dev
```

Tarayıcıdaki Vite adresinin sonuna `/lab` ekleyin.

## Kontroller

```powershell
npm run lint
npm run verify:pour-scene
npm run build
```
