# Airport Ground Handling Simulator — JavaScript 3D

Prototype 3D berbasis Three.js. Proyek disiapkan agar dapat dijalankan di browser dan dibungkus menjadi APK Android dengan Capacitor.

## Isi prototype
- Apron, marka parkir, taxiway, terminal, lampu apron.
- Pesawat penumpang generik 3D berbasis geometri Three.js.
- Baggage tractor, beberapa baggage cart, pushback tug, fuel truck, catering truck.
- Kontrol kendaraan, kamera orbit sederhana, HUD, dan misi pendek.
- Kontrol layar sentuh serta keyboard.

## Menjalankan di PC
Perlu Node.js versi LTS.
1. Ekstrak ZIP.
2. Buka terminal di folder proyek.
3. Jalankan `npm install`
4. Jalankan `npm run start`
5. Buka alamat lokal yang ditampilkan Vite.

## Membuat APK Android
Pembuatan APK membutuhkan komputer (Windows/macOS/Linux) dengan Android Studio dan Android SDK:
1. `npm install`
2. `npm run build`
3. `npx cap add android`
4. `npx cap sync android`
5. `npx cap open android`
6. Di Android Studio, pilih Build > Build Bundle(s) / APK(s) > Build APK(s).

## Penting
- ZIP ini adalah source code proyek, bukan APK siap instal.
- Build APK native membutuhkan Android Studio/SDK pada komputer.
- Three.js dimuat dari dependency npm; jalankan `npm install` sebelum build.
- Visual 3D adalah prototype procedural. Untuk visual realistis tingkat tinggi, tambahkan model 3D berlisensi yang sesuai, tekstur PBR, animasi, audio, collision, dan optimasi.
- Untuk performa Android, turunkan shadow map atau matikan shadow bila perangkat terasa berat.
