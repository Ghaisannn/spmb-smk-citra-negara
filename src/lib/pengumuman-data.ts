import { JADWAL } from "./spmb-info";

export type Post = {
  id: string;
  featured?: boolean;
  kategori: string;
  tone: "urgent" | "green" | "gray";
  tanggal: string;
  waktu?: string;
  metaKanan?: { icon: "clock" | "cbt" | "id" | "megaphone"; teks: string };
  judul: string;
  // Tulis [[teks]] untuk menyorot teks dengan warna hijau.
  isi: string;
  file?: { nama: string; info: string; href: string };
  tags: string[];
  dilihat?: number;
  aksi?: {
    label: string;
    href: string;
    icon: "down" | "right" | "download" | "file";
    gaya: "tombol" | "link";
  }[];
};

// Pengumuman bawaan (informasi tetap). Pengumuman dari panitia dibuat lewat menu Pengumuman admin.
export const POSTS: Post[] = [
  {
    id: "panduan-cbt",
    kategori: "Akademik & Seleksi",
    tone: "green",
    tanggal: "5 April 2026",
    metaKanan: { icon: "cbt", teks: "Ujian CBT" },
    judul: "Jadwal dan Panduan Teknis Pelaksanaan Ujian CBT Gelombang 1",
    isi: `Ujian CBT dikerjakan secara online pada ${JADWAL.cbt.panjang}. Panduan berisi ketentuan perangkat dan browser, cara memulai ujian, navigasi soal, serta tata cara pengerjaan secara mandiri.`,
    tags: ["Panduan PDF", "Ujian Daring"],
    aksi: [
      { label: "Lihat Rincian Sesi", href: "/dashboard/calon-siswa/jadwal", icon: "down", gaya: "link" },
      { label: "Unduh Panduan", href: "/files/panduan-teknis-cbt.pdf", icon: "download", gaya: "tombol" },
    ],
  },
  {
    id: "verifikasi-berkas",
    kategori: "Berkas & Daftar Ulang",
    tone: "gray",
    tanggal: "28 Maret 2026",
    metaKanan: { icon: "id", teks: "Verifikasi Panitia" },
    judul: "Verifikasi Berkas Dokumen Persyaratan Pendaftar",
    isi: "Pemberitahuan bagi calon siswa yang berkasnya ditandai perlu perbaikan, misalnya Kartu Keluarga atau Akta Kelahiran yang belum terbaca jelas. Segera unggah ulang melalui menu Berkas Pendaftaran. Alasan perbaikan tampil di notifikasi dan di halaman berkas.",
    tags: ["Perbaikan Berkas", "Panitia Verifikasi"],
    aksi: [
      { label: "Instruksi Unggah Ulang", href: "/dashboard/calon-siswa/berkas", icon: "right", gaya: "link" },
    ],
  },
  {
    id: "pembukaan",
    kategori: "Informasi Umum",
    tone: "green",
    tanggal: "1 Februari 2026",
    metaKanan: { icon: "megaphone", teks: "Pembukaan Jalur" },
    judul: "Pembukaan Pendaftaran Murid Baru Gelombang 1 TP 2026/2027",
    isi: `SMK Citra Negara membuka pendaftaran peserta didik baru TP 2026/2027 secara online pada ${JADWAL.pendaftaran.panjang}. Tersedia 6 program keahlian: TJKT, DKV, MPLB, PPLG, Perhotelan, dan Pemasaran.`,
    tags: ["Pendaftaran Online", "Brosur SPMB 2026"],
    aksi: [
      { label: "Unduh Brosur", href: "/files/brosur-spmb-2026.pdf", icon: "file", gaya: "tombol" },
    ],
  },
];

export const FAQ = [
  {
    q: "Kapan batas akhir daftar ulang Gelombang 1?",
    a: `Daftar ulang dan verifikasi fisik berkas dilakukan pada ${JADWAL.daftarUlang.panjang} pukul ${JADWAL.daftarUlang.jam} di loket panitia SPMB.`,
  },
  {
    q: "Bagaimana jika berkas verifikasi ditolak?",
    a: "Anda akan menerima notifikasi beserta alasannya. Unggah ulang berkas yang benar melalui menu Berkas Pendaftaran sebelum batas waktu verifikasi.",
  },
  {
    q: "Bisakah pindah pilihan program keahlian?",
    a: "Pilihan program dapat diubah selama formulir belum dikirim. Setelah dikirim, perubahan hanya dapat diajukan melalui panitia.",
  },
  {
    q: "Apakah biaya formulir dapat dikembalikan?",
    a: "Biaya pendaftaran yang sudah diverifikasi tidak dapat dikembalikan. Hubungi panitia jika terjadi kelebihan transfer.",
  },
];