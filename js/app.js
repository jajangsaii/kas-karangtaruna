// === 1. DATA PENGGUNA SEMENTARA ===
// Sambil menunggu database utama, kita buat simulasi akun.
const dbUsers = {
    "admin": { password: "123", role: "admin" },
    "petugas": { password: "123", role: "sekretaris" }
};


// === 2. FUNGSI LOGIN ===
function login() {
    // Mengambil nilai yang diketik user di form input
    const inputUser = document.getElementById("username").value;
    const inputPass = document.getElementById("password").value;

    // Pengecekan kecocokan data
    if (dbUsers[inputUser] && dbUsers[inputUser].password === inputPass) {
        
        const userRole = dbUsers[inputUser].role;
        
        // Simpan sesi ke penyimpanan browser (LocalStorage)
        localStorage.setItem("sesiLogin", userRole);
        
        // Arahkan ke dashboard yang tepat
        tampilkanDashboard(userRole);
        
    } else {
        alert("Username atau Password salah! Silakan coba lagi.");
    }
}


// === 3. FUNGSI PENGATUR LAYAR (ROUTING) ===
function tampilkanDashboard(role) {
    // 1. Sembunyikan form login terlebih dahulu
    document.getElementById("login-screen").style.display = "none";

    // 2. Cek Role dan tampilkan halaman yang sesuai
    if (role === "admin") {
        document.getElementById("admin-dashboard").style.display = "block";
    } else if (role === "sekretaris") {
        document.getElementById("sekretaris-dashboard").style.display = "block";
    }
}


// === 4. FUNGSI LOGOUT ===
function logout() {
    // Hapus sesi dari penyimpanan browser
    localStorage.removeItem("sesiLogin");
    
    // Sembunyikan semua dashboard
    document.getElementById("admin-dashboard").style.display = "none";
    document.getElementById("sekretaris-dashboard").style.display = "none";
    
    // Bersihkan sisa ketikan di form login
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    
    // Tampilkan kembali layar login
    document.getElementById("login-screen").style.display = "block";
}


// === 5. CEK SESI OTOMATIS SAAT APLIKASI DIBUKA ===
// Fungsi ini berjalan otomatis setiap kali HP/Browser membuka aplikasi
window.onload = function() {
    const roleTersimpan = localStorage.getItem("sesiLogin");
    
    // Jika sebelumnya sudah login dan belum logout, langsung lewati layar login
    if (roleTersimpan) {
        tampilkanDashboard(roleTersimpan);
    }
}
// === 6. LOGIKA FORM INPUT KAS (MENU SEKRETARIS) ===

// Fungsi membuka layar form
function showInputKas() {
    document.getElementById("sekretaris-dashboard").style.display = "none";
    document.getElementById("input-kas-screen").style.display = "block";
    aturFormBerdasarkanJenis(); // Set tampilan awal form
}

// Fungsi tombol kembali
function kembaliKeDashboard() {
    document.getElementById("input-kas-screen").style.display = "none";
    const roleSaatIni = localStorage.getItem("sesiLogin");
    tampilkanDashboard(roleSaatIni); // Arahkan kembali ke dashboard yang benar
}

// Trik UI: Sembunyikan kolom "Nama Anggota" jika itu Pengeluaran
function aturFormBerdasarkanJenis() {
    const jenis = document.getElementById("jenis-transaksi").value;
    const grupAnggota = document.getElementById("grup-anggota");
    
    if (jenis === "masuk") {
        grupAnggota.style.display = "block"; 
    } else {
        grupAnggota.style.display = "none";  
        document.getElementById("nama-anggota").value = ""; // Reset isian
    }
}

// Fungsi utama: Menyimpan data ketika tombol di-klik
function simpanTransaksi(event) {
    event.preventDefault(); // Mencegah halaman me-refresh sendiri

    // Ambil semua data yang diketik/dipilih
    const jenis = document.getElementById("jenis-transaksi").value;
    const anggota = document.getElementById("nama-anggota").value;
    const nominal = document.getElementById("nominal").value;
    const kategori = document.getElementById("kategori").value;
    const keterangan = document.getElementById("keterangan").value;

    // Cegah error: Jika uang masuk, harus ada nama anggota yang dipilih
    if (jenis === "masuk" && anggota === "") {
        alert("Pilih nama anggota yang membayar kas!");
        return;
    }

    // Susun datanya menjadi satu objek
    const dataBaru = {
        id_transaksi: Date.now(), // Bikin ID unik berdasarkan waktu detik ini
        waktu_input: new Date().toLocaleString('id-ID'), // Jam dan tanggal saat ini
        jenis: jenis,
        anggota: anggota,
        nominal: parseInt(nominal),
        kategori: kategori,
        keterangan: keterangan
    };

    // Ambil laci database lama (kalau kosong, bikin laci baru '[]')
    let dbTransaksi = JSON.parse(localStorage.getItem("TabelTransaksi")) || [];
    
    // Masukkan data baru ke dalam laci
    dbTransaksi.push(dataBaru);
    
    // Kunci kembali lacinya (Simpan ke LocalStorage)
    localStorage.setItem("TabelTransaksi", JSON.stringify(dbTransaksi));

    alert("Mantap! Data berhasil dicatat.");
	
	// ... (kode sebelumnya) ...
    
    // Kunci kembali lacinya (Simpan ke LocalStorage)
    localStorage.setItem("TabelTransaksi", JSON.stringify(dbTransaksi));

    // +++ TAMBAHAN BARU: Kirim data yang baru diketik ke Google Sheets +++
    kirimKeGoogleSheets(dataBaru);

    alert("Mantap! Data berhasil dicatat.");
    
    // ... (kode reset form) ...
    
    // Bersihkan form untuk input selanjutnya
    document.getElementById("form-transaksi").reset();
    aturFormBerdasarkanJenis();
}
// === 7. FUNGSI KIRIM KE GOOGLE SHEETS ===

function kirimKeGoogleSheets(dataTransaksi) {
    // === REVISI: Ambil link dinamis yang disimpan oleh Admin ===
    const linkRahasia = localStorage.getItem("https://script.google.com/macros/s/AKfycbxU3gT2Kvx4EncNDlcZNMwnPgVFn-vfI9tbRzYQSlRafC11PNrDkmiSZowBLMIyw-s/exec"); 
    
    // Jika link kosong atau belum diatur, hentikan pengiriman
    if (!linkRahasia || linkRahasia.trim() === "") {
        console.log("Integrasi Sheets belum disetting Admin. Data hanya tersimpan lokal.");
        // Beri tahu petugas agar lapor Admin
        alert("Peringatan: Tautan Google Sheets belum diatur oleh Admin. Data hanya tersimpan di HP ini.");
        return;
    }

    console.log("Mengirim data ke awan...");

    // Tembakkan data ke Google Sheets
    fetch(linkRahasia, {
        method: 'POST',
        // Kita pakai text/plain agar Google tidak memblokir sistem keamanan (CORS) dari HP
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(dataTransaksi)
    })
    .then(response => {
        console.log("Data berhasil mendarat di Google Sheets!");
    })
    .catch(error => {
        console.error("Gagal mengirim ke internet, cek koneksi:", error);
    });
}

// === 8. LOGIKA PENGATURAN ADMIN ===

// Fungsi membuka layar pengaturan
function showSettings() {
    document.getElementById("admin-dashboard").style.display = "none";
    document.getElementById("pengaturan-screen").style.display = "block";
    
    // Tampilkan link yang tersimpan (jika ada) saat layar dibuka
    const linkTersimpan = localStorage.getItem("LinkGoogleSheets");
    if (linkTersimpan) {
        document.getElementById("link-sheets").value = linkTersimpan;
    }
}

// Fungsi menyimpan link dari form Admin
function simpanPengaturan() {
    const inputLink = document.getElementById("link-sheets").value;
    
    if (inputLink.trim() === "") {
        alert("Link tidak boleh kosong!");
        return;
    }

    // Simpan link tersebut secara permanen di browser HP ini
    localStorage.setItem("LinkGoogleSheets", inputLink);
    alert("Pengaturan berhasil disimpan! Aplikasi sudah terhubung ke Google Sheets.");
    
    kembaliKeDashboard();
}

// Fungsi darurat: Reset data jika HP memori penuh / ganti akun
function resetDataLokal() {
    const konfirmasi = confirm("YAKIN? Ini akan menghapus semua riwayat kas yang tersimpan di HP ini (Data di Google Sheets tetap aman).");
    if (konfirmasi) {
        localStorage.removeItem("TabelTransaksi");
        alert("Data lokal berhasil dibersihkan.");
    }
}

// === 9. LOGIKA LAPORAN KEUANGAN ===

// Fungsi untuk membuka layar laporan
function showReports() {
    document.getElementById("admin-dashboard").style.display = "none";
    document.getElementById("sekretaris-dashboard").style.display = "none";
    
    document.getElementById("laporan-screen").style.display = "block";
    
    // Panggil fungsi untuk mencetak data setiap kali layar ini dibuka
    renderLaporan();
}

// Alat bantu untuk mengubah angka "10000" menjadi "Rp 10.000"
function formatRupiah(angka) {
    return new Intl.NumberFormat('id-ID', { 
        style: 'currency', 
        currency: 'IDR', 
        minimumFractionDigits: 0 
    }).format(angka);
}

// Fungsi utama menarik data dan menampilkannya
function renderLaporan() {
    // Ambil data, kalau kosong jadikan array kosong []
    const dbTransaksi = JSON.parse(localStorage.getItem("TabelTransaksi")) || [];
    const tbody = document.getElementById("tabel-laporan-body");
    
    let totalMasuk = 0;
    let totalKeluar = 0;
    
    // Kosongkan isi tabel sebelum diisi ulang
    tbody.innerHTML = "";

    // Jika belum ada data sama sekali
    if (dbTransaksi.length === 0) {
        tbody.innerHTML = "<tr><td colspan='2' style='text-align:center; padding:15px;'>Belum ada transaksi tercatat.</td></tr>";
        document.getElementById("total-masuk").innerText = "Rp 0";
        document.getElementById("total-keluar").innerText = "Rp 0";
        document.getElementById("saldo-akhir").innerText = "Rp 0";
        return;
    }

    // Balik urutan data agar transaksi terbaru muncul paling atas
    const dataTerbaruDiAtas = [...dbTransaksi].reverse();

    dataTerbaruDiAtas.forEach(trx => {
        // Hitung akumulasi
        if (trx.jenis === "masuk") {
            totalMasuk += trx.nominal;
        } else {
            totalKeluar += trx.nominal;
        }

        // Tentukan warna dan simbol (+/-)
        const warnaNominal = trx.jenis === "masuk" ? "green" : "red";
        const simbol = trx.jenis === "masuk" ? "+" : "-";
        
        // Cek apakah ada nama anggota (untuk kas masuk)
        const teksAnggota = trx.anggota ? `<br><small style="color:#1976d2;">Dari: ${trx.anggota}</small>` : "";

        // Susun baris HTML
        const tr = document.createElement("tr");
        tr.innerHTML = `
            <td style="padding: 10px; border: 1px solid #ccc;">
                <span style="font-size: 11px; color: #888;">${trx.waktu_input}</span><br>
                <strong>${trx.kategori}</strong>
                <span style="display:block; font-size: 13px; color: #555; margin-top:3px;">${trx.keterangan}</span>
                ${teksAnggota}
            </td>
            <td style="padding: 10px; border: 1px solid #ccc; color: ${warnaNominal}; font-weight: bold; text-align: right; vertical-align: top;">
                ${simbol} ${formatRupiah(trx.nominal).replace('Rp', '').trim()}
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Lempar hasil perhitungan ke Kartu Ringkasan HTML
    document.getElementById("total-masuk").innerText = formatRupiah(totalMasuk);
    document.getElementById("total-keluar").innerText = formatRupiah(totalKeluar);
    document.getElementById("saldo-akhir").innerText = formatRupiah(totalMasuk - totalKeluar);
}

// === 10. LOGIKA TOMBOL INSTALL PWA ===

let simpanPromptInstall;
const tombolInstall = document.getElementById('btn-install');

// 1. Mencegat penawaran install bawaan browser
window.addEventListener('beforeinstallprompt', (e) => {
    // Mencegah browser menampilkan notifikasi bawaannya
    e.preventDefault();
    
    // Simpan event ke dalam variabel agar bisa dipanggil nanti
    simpanPromptInstall = e;
    
    // Munculkan tombol "Install Aplikasi ke HP" buatan kita
    tombolInstall.style.display = 'block';
});

// 2. Apa yang terjadi saat tombol kita diklik?
tombolInstall.addEventListener('click', async () => {
    // Sembunyikan tombol kita karena proses sudah dimulai
    tombolInstall.style.display = 'none';
    
    // Munculkan dialog penawaran install resmi dari Android/Sistem
    simpanPromptInstall.prompt();
    
    // Tunggu pilihan pengguna (apakah mereka klik "Install" atau "Batal")
    const { outcome } = await simpanPromptInstall.userChoice;
    console.log(`Pilihan pengguna: ${outcome}`);
    
    // Kosongkan variabel karena prompt hanya bisa dipanggil sekali
    simpanPromptInstall = null;
});

// 3. Deteksi jika aplikasi berhasil terpasang
window.addEventListener('appinstalled', () => {
    // Pastikan tombol tetap tersembunyi
    tombolInstall.style.display = 'none';
    simpanPromptInstall = null;
    console.log('Aplikasi Karang Taruna sukses diinstal!');
});