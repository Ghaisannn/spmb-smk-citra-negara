// SATU-SATUNYA tempat data sekolah, kontak, dan jadwal SPMB.
// Ubah di sini, maka landing page, dashboard siswa, dan pengumuman ikut berubah.

export const SEKOLAH = {
  nama: "SMK Citra Negara",
  kota: "Depok",
  alamat: "Jl. Raya Tanah Baru, Beji, Kota Depok, Jawa Barat 16421",
  akreditasi: "A",
};

// GANTI dengan kontak asli panitia SPMB.
export const KONTAK = {
  telp: "0811-2345-6789",
  wa: "https://wa.me/6281123456789",
  email: "spmb@smkcitranegara.sch.id",
  jam: "Senin - Sabtu, 08.00 - 15.00 WIB",
};

// GANTI dengan jadwal resmi dari panitia.
export const JADWAL = {
  pendaftaran: { judul: "Pendaftaran Online", singkat: "1 Feb – 31 Mar 2026", panjang: "01 Februari – 31 Maret 2026" },
  verifikasi: { judul: "Verifikasi Berkas", singkat: "1 - 5 Apr 2026", panjang: "01 – 05 April 2026" },
  cbt: { judul: "Tes Minat & Bakat (CBT)", singkat: "8 Apr 2026", panjang: "08 April 2026" },
  pengumuman: { judul: "Pengumuman Hasil", singkat: "12 Apr 2026", panjang: "12 April 2026 (Pukul 09.00 WIB)" },
  daftarUlang: { judul: "Daftar Ulang", singkat: "14 - 18 Apr 2026", panjang: "14 – 18 April 2026", jam: "08.00 - 15.00 WIB" },
};

export const JADWAL_RINGKAS = [
  { label: JADWAL.pendaftaran.judul, date: JADWAL.pendaftaran.singkat, bold: true },
  { label: JADWAL.verifikasi.judul, date: JADWAL.verifikasi.singkat },
  { label: "Tes Minat & Bakat", date: JADWAL.cbt.singkat },
  { label: JADWAL.pengumuman.judul, date: JADWAL.pengumuman.singkat },
  { label: JADWAL.daftarUlang.judul, date: JADWAL.daftarUlang.singkat },
];

export const PROGRAM_RESMI = [
  { kode: "TJKT", nama: "Teknik Jaringan Komputer & Telekomunikasi" },
  { kode: "DKV", nama: "Desain Komunikasi Visual" },
  { kode: "MPLB", nama: "Manajemen Perkantoran & Layanan Bisnis" },
  { kode: "PPLG", nama: "Pengembangan Perangkat Lunak & Gim" },
  { kode: "Perhotelan", nama: "Perhotelan" },
  { kode: "Pemasaran", nama: "Pemasaran (Bisnis Daring)" },
];