// Nama laci penyimpanan khusus untuk file-file tampilan aplikasi (App Shell)
const CACHE_NAME = "kas-karang-taruna-v1";

// Daftar file yang WAJIB didownload dan disimpan ke HP saat pertama kali dibuka
const urlsToCache = [
  "./", // Halaman akar
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/app.js"
  // Catatan: Jika nanti kamu sudah punya file icon-192x192.png, tambahkan ke sini
];

// === TAHAP 1: INSTALASI ===
// Saat aplikasi pertama kali dibuka, Service Worker akan membungkus semua file di atas ke dalam Cache (memori HP)
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("Service Worker: Menyimpan aset ke cache...");
      return cache.addAll(urlsToCache);
    })
  );
  // Langsung aktifkan versi terbaru tanpa menunggu tab ditutup
  self.skipWaiting();
});

// === TAHAP 2: AKTIVASI ===
// Membersihkan cache versi lama jika ada update aplikasi (misal: CACHE_NAME diubah ke v2)
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log("Service Worker: Menghapus cache lama...", cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// === TAHAP 3: INTERSEPSI JARINGAN (SAAT OFFLINE) ===
// Setiap kali aplikasi butuh memuat halaman atau file, lewati Service Worker dulu
self.addEventListener("fetch", (event) => {
  // Pengecualian: Biarkan request ke Google Sheets API tetap menembak ke internet (jangan di-cache)
  if (event.request.url.includes("script.google.com")) {
    return; // Biarkan browser yang tangani secara normal
  }

  // Strategi: "Cache First, Fallback to Network"
  // Cari di cache dulu. Kalau ada, tampilkan. Kalau tidak ada, baru ambil dari internet.
  event.respondWith(
    caches.match(event.request).then((response) => {
      // Jika file ditemukan di cache HP, kembalikan file tersebut
      if (response) {
        return response;
      }
      // Jika tidak ada di cache, terpaksa ambil dari internet (Network)
      return fetch(event.request);
    })
  );
});